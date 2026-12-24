import { useEffect, useState } from 'react';
import { Activity, Clock, LoaderCircle, Network, Target, X } from 'lucide-react';
import type { ActiveRun, AgentDef, Goal, Project, QueuedTask, TeamTaskProgress } from '../types';
import { AgentAvatar, initials } from './AgentAvatar';

type WorkBoardModalProps = {
  runs: Record<string, ActiveRun>;
  project: Project;
  agents: AgentDef[];
  agentMap: Record<string, AgentDef>;
  goal: Goal | null;
  teamTasks: TeamTaskProgress[];
  maxConcurrency: number;
  onClose: () => void;
  onStop: (agentId: string) => Promise<boolean> | void;
  onOpenGoal: () => void;
};

const clip = (text: unknown, max = 180) => {
  const s = String(text ?? '').replace(/\s+/g, ' ').trim();
  return s.length > max ? `${s.slice(0, max - 1)}…` : s;
};

function elapsed(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ${s % 60}s`;
  return `${Math.floor(m / 60)}h ${m % 60}m`;
}

function kindLabel(run: ActiveRun) {
  switch (run.kind) {
    case 'goal':
      return run.goalStep === 'verify' ? 'Goal check' : run.goalStep === 'lead' ? 'Goal lead' : 'Goal task';
    case 'team':
      return 'Team task';
    case 'relay':
      return run.fromAgentName ? `Relay from ${run.fromAgentName.split(' ')[0]}` : 'Relay';
    case 'handoff':
      return 'Handoff';
    case 'visual':
      return 'Visual fix';
    case 'rework':
      return 'Correction';
    case 'gate':
      return 'Quality check';
    case 'approval':
      return 'Approval';
    default:
      return 'Task';
  }
}

function queueItemLabel(item: QueuedTask) {
  const kind = item.params?.kind;
  if (kind === 'rework') return 'Correction of the last report';
  if (kind === 'gate') return 'Quality check';
  return clip(item.params?.display || item.params?.message || 'Queued task', 160);
}

export function WorkBoardModal({
  runs,
  project,
  agents,
  agentMap,
  goal,
  teamTasks,
  maxConcurrency,
  onClose,
  onStop,
  onOpenGoal,
}: WorkBoardModalProps) {
  const [now, setNow] = useState(() => Date.now());
  const [stopping, setStopping] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      onClose();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onClose]);

  const active = Object.values(runs).sort((a, b) => a.startedAt - b.startedAt);
  const shownTeams = [...teamTasks].sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 3);
  const queued = agents
    .map((agent) => ({
      agent,
      state: project.agents[agent.id],
      queue: project.agents[agent.id]?.queue || [],
    }))
    .filter((item) => item.queue.length > 0);
  const queuedCount = queued.reduce((n, item) => n + item.queue.length, 0);

  const goalOpen = Boolean(goal && (goal.status === 'active' || goal.status === 'paused'));
  const lead = goal ? agentMap[goal.leadId] : null;
  const leadRun = goal ? runs[goal.leadId] : null;
  const checkerRun = goal?.checkerId ? runs[goal.checkerId] : null;
  const roundTasks = goalOpen && goal ? goal.tasks.filter((t) => t.round === goal.round) : [];
  const counts = {
    running: roundTasks.filter((t) => t.status === 'running').length,
    queued: roundTasks.filter((t) => t.status === 'queued').length,
    done: roundTasks.filter((t) => t.status === 'done').length,
    failed: roundTasks.filter((t) => t.status === 'failed').length,
  };
  const met = goalOpen && goal ? goal.criteria.filter((c) => c.met).length : 0;
  const total = goalOpen && goal ? goal.criteria.length : 0;
  const busy = active.length >= maxConcurrency;

  let goalNow = '';
  let goalMoving = true;
  if (goalOpen && goal) {
    if (goal.phase === 'measure') {
      goalNow = 'Nexus is measuring the finished files';
    } else if (goal.phase === 'work') {
      goalNow =
        counts.running > 0
          ? `Round ${goal.round}: ${counts.running} running · ${counts.queued} queued · ${counts.done} done`
          : counts.queued > 0
            ? `Round ${goal.round}: ${counts.queued} task${counts.queued === 1 ? '' : 's'} waiting for a free desk lane (${active.length}/${maxConcurrency} busy)`
            : `Round ${goal.round}: wrapping up`;
      goalMoving = counts.running > 0;
    } else if (goal.phase === 'verify') {
      const who = agentMap[goal.checkerId || '']?.firstName || 'A teammate';
      if (checkerRun) goalNow = `${who} is checking whether the goal is really reached`;
      else {
        goalNow = busy ? `${who} is waiting for a free desk lane to run the check (${active.length}/${maxConcurrency} busy)` : `${who} is starting the independent check…`;
        goalMoving = false;
      }
    } else if (goal.round) {
      if (leadRun?.kind === 'goal') goalNow = `${lead?.firstName || 'The lead'} is reviewing round ${goal.round}`;
      else if (leadRun) goalNow = `${lead?.firstName || 'The lead'} is finishing another task, then reviews round ${goal.round}`;
      else {
        goalNow = busy
          ? `${lead?.firstName || 'The lead'} is waiting for a free desk lane to review round ${goal.round} (${active.length}/${maxConcurrency} busy)`
          : `${lead?.firstName || 'The lead'} is starting the review of round ${goal.round}…`;
        goalMoving = false;
      }
    } else if (leadRun?.kind === 'goal') {
      goalNow = `${lead?.firstName || 'The lead'} is planning the first round`;
    } else if (leadRun) {
      goalNow = `${lead?.firstName || 'The lead'} is finishing another task, then plans the first round`;
    } else {
      goalNow = busy
        ? `${lead?.firstName || 'The lead'} is waiting for a free desk lane to plan the first round (${active.length}/${maxConcurrency} busy)`
        : `${lead?.firstName || 'The lead'} is starting to plan the first round…`;
      goalMoving = false;
    }
  }

  const stop = async (agentId: string) => {
    setStopping(agentId);
    try {
      await onStop(agentId);
    } finally {
      setStopping(null);
    }
  };

  return (
    <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal modal--work" role="dialog" aria-modal="true" aria-labelledby="work-title">
        <div className="modal__head">
          <div>
            <div className="eyebrow eyebrow--mint">
              <Activity size={12} /> Live work
            </div>
            <h2 id="work-title">
              {active.length > 0
                ? `${active.length} working now${queuedCount ? ` · ${queuedCount} queued` : ''}`
                : queuedCount > 0
                  ? `${queuedCount} waiting in queues`
                  : 'All quiet right now'}
            </h2>
            <p>Exactly what every agent is doing, their latest step, and what starts next.</p>
          </div>
          <button type="button" className="icon-btn modal__close" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        {goalOpen && goal && (
          <section className="work-goal" aria-label="Team goal progress">
            <div className="work-goal__head">
              <span className="work-goal__badge">
                <Target size={12} /> Team goal · {goal.status === 'paused' ? 'Waiting for you' : `Round ${Math.max(goal.round, 1)}`}
              </span>
              <button type="button" className="work-link" onClick={onOpenGoal}>
                Open goal
              </button>
            </div>
            <p className="work-goal__text">{clip(goal.text, 260)}</p>
            <p className="work-goal__now">
              <LoaderCircle size={12} className={goalMoving ? 'spin' : ''} /> {goalNow}
            </p>
            {total > 0 && (
              <div className="work-goal__progress">
                <div className="work-bar" aria-hidden="true">
                  <i style={{ width: `${Math.round((met / total) * 100)}%` }} />
                </div>
                <span>
                  {met}/{total} criteria met
                </span>
              </div>
            )}
            {roundTasks.length > 0 && (
              <div className="work-chips">
                {counts.running > 0 && <span className="work-chip is-running">{counts.running} running</span>}
                {counts.queued > 0 && <span className="work-chip">{counts.queued} next</span>}
                {counts.done > 0 && <span className="work-chip is-done">{counts.done} done</span>}
                {counts.failed > 0 && <span className="work-chip is-failed">{counts.failed} failed</span>}
              </div>
            )}
          </section>
        )}

        {shownTeams.length > 0 && (
          <section className="work-section work-teams" aria-label="Team task progress">
            <h3>
              Team tasks <em>{shownTeams.length}</em>
            </h3>
            {shownTeams.map((team) => {
              const assignments = team.assignments || [];
              const teamCounts = {
                done: assignments.filter((a) => a.status === 'done').length,
                running: assignments.filter((a) => a.status === 'running').length,
                queued: assignments.filter((a) => a.status === 'queued').length,
                issues: assignments.filter((a) => a.status === 'failed' || a.status === 'stopped').length,
              };
              const total = assignments.length;
              const pct = total ? Math.round((teamCounts.done / total) * 100) : 0;
              const leadAgent = agentMap[team.leadAgentId];
              return (
                <article key={team.id} className="work-team" data-team-task={team.id} data-status={team.status}>
                  <div className="work-team__head">
                    <span className="work-team__badge">
                      <Network size={12} /> Team task
                    </span>
                    {leadAgent && (
                      <span className="work-team__lead">
                        <AgentAvatar agent={leadAgent} size={20} /> {leadAgent.name} leads
                      </span>
                    )}
                    <span className={`work-team__status is-${team.status}`}>
                      {team.status === 'running' ? 'In progress' : team.status === 'issues' ? 'Finished with issues' : 'Done'}
                    </span>
                    <span className="work-team__count">
                      {teamCounts.done}/{total} done
                    </span>
                  </div>
                  <p className="work-team__title" title={team.task}>
                    {clip(team.task, 260)}
                  </p>
                  <div className="work-team__progress">
                    <div className="work-bar" aria-hidden="true">
                      <i style={{ width: `${pct}%` }} />
                    </div>
                    <span>{pct}%</span>
                  </div>
                  <div className="work-chips">
                    {teamCounts.running > 0 && <span className="work-chip is-running">{teamCounts.running} working</span>}
                    {teamCounts.queued > 0 && <span className="work-chip">{teamCounts.queued} next</span>}
                    {teamCounts.done > 0 && <span className="work-chip is-done">{teamCounts.done} done</span>}
                    {teamCounts.issues > 0 && <span className="work-chip is-failed">{teamCounts.issues} failed</span>}
                  </div>
                  <ul className="work-assignments">
                    {assignments.map((a) => {
                      const agent = agentMap[a.toAgentId];
                      const from = a.fromAgentId ? agentMap[a.fromAgentId] : null;
                      const run = runs[a.toAgentId];
                      const activeRun = a.runId && run?.runId === a.runId ? run : null;
                      const role = a.kind === 'lead' ? 'Lead' : a.kind === 'reply' ? (from ? `Reply to ${from.firstName}` : 'Reply') : from ? `From ${from.firstName}` : 'Relay';
                      const statusText =
                        a.status === 'queued' ? 'Next' : a.status === 'running' ? 'Working' : a.status === 'done' ? 'Done' : a.status === 'stopped' ? 'Stopped' : 'Failed';
                      return (
                        <li key={a.id} className={`work-assignment is-${a.status}`} data-status={a.status} data-agent={a.toAgentId}>
                          <div className="work-assignment__avatar">
                            {agent ? (
                              <AgentAvatar agent={agent} size={26} active={a.status === 'running'} />
                            ) : (
                              <span className="work-run__fallback">{initials(a.toAgentId)}</span>
                            )}
                          </div>
                          <div className="work-assignment__body">
                            <div className="work-assignment__head">
                              <strong>{agent?.name || a.toAgentId}</strong>
                              <span className="work-assignment__role">{agent?.shortRole || agent?.role || ''}</span>
                              <em className="work-assignment__kind">{role}</em>
                              <span className={`work-assign-status is-${a.status}`}>{statusText}</span>
                              {a.status === 'running' && a.startedAt ? (
                                <span className="work-assignment__time">
                                  <Clock size={10} /> {elapsed(now - a.startedAt)}
                                </span>
                              ) : null}
                              {a.status === 'done' && a.durationMs ? (
                                <span className="work-assignment__time">
                                  <Clock size={10} /> {elapsed(a.durationMs)}
                                </span>
                              ) : null}
                            </div>
                            <p className="work-assignment__task" title={a.task}>
                              {clip(a.task, 220)}
                            </p>
                            {a.status === 'running' && activeRun && (
                              <div className="work-assignment__now">
                                <LoaderCircle size={11} className="spin" />
                                <span>{activeRun.thought?.text || 'Working…'}</span>
                              </div>
                            )}
                            {a.status === 'queued' && (
                              <div className="work-assignment__now is-waiting">
                                <Clock size={11} />
                                <span>Waiting for a free desk lane</span>
                              </div>
                            )}
                            {a.status === 'done' && a.summary && (
                              <div className="work-assignment__result" title={a.summary}>
                                ✓ {clip(a.summary, 150)}
                              </div>
                            )}
                            {(a.status === 'failed' || a.status === 'stopped') && a.summary && (
                              <div className="work-assignment__result is-error" title={a.summary}>
                                {clip(a.summary, 150)}
                              </div>
                            )}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </article>
              );
            })}
          </section>
        )}

        <section className="work-section">
          <h3>
            Working now <em>{active.length}</em>
          </h3>
          {active.length === 0 ? (
            <p className="work-empty">No agent is working right now.</p>
          ) : (
            <ul className="work-list">
              {active.map((run) => {
                const agent = agentMap[run.agentId];
                const steps = run.steps || [];
                const recent = steps.slice(-3);
                return (
                  <li key={run.runId} className="work-run" data-kind={run.kind || 'task'} data-agent={run.agentId}>
                    <div className="work-run__avatar">
                      {agent ? (
                        <AgentAvatar agent={agent} size={36} active />
                      ) : (
                        <span className="work-run__fallback">{initials(run.agentId)}</span>
                      )}
                    </div>
                    <div className="work-run__body">
                      <div className="work-run__head">
                        <strong>{agent?.name || run.agentId}</strong>
                        <span className="work-run__role">{agent?.shortRole || agent?.role || ''}</span>
                        <span className={`work-kind work-kind--${run.kind || 'task'}`}>{kindLabel(run)}</span>
                        <span className="work-run__time">
                          <Clock size={11} /> {elapsed(now - run.startedAt)}
                        </span>
                      </div>
                      <p className="work-run__task" title={run.taskLabel || ''}>
                        {clip(run.taskLabel || 'Working on this task…', 230)}
                      </p>
                      <div className="work-run__now">
                        <LoaderCircle size={12} className="spin" />
                        <span>{run.thought?.text || 'Starting the CLI…'}</span>
                        <small>
                          {steps.length} step{steps.length === 1 ? '' : 's'}
                        </small>
                      </div>
                      {recent.length > 1 && (
                        <div className="work-run__steps">
                          {recent.map((step, i) => (
                            <span key={i} className={`work-step is-${step.kind}`} title={step.text}>
                              {clip(step.text, 64)}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      className="work-run__stop"
                      disabled={stopping === run.agentId}
                      onClick={() => void stop(run.agentId)}
                      title={`Stop ${agent?.firstName || 'this agent'}`}
                    >
                      {stopping === run.agentId ? 'Stopping…' : 'Stop'}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {queued.length > 0 && (
          <section className="work-section">
            <h3>
              Up next <em>{queuedCount}</em>
            </h3>
            <ul className="work-queues">
              {queued.map(({ agent, state, queue }) => (
                <li key={agent.id} className="work-queue" data-agent={agent.id}>
                  <AgentAvatar agent={agent} size={30} />
                  <div className="work-queue__body">
                    <div className="work-queue__head">
                      <strong>{agent.firstName}</strong>
                      <span>
                        {queue.length} queued {state?.queueHeld ? `· ${state.queueHeld}` : ''}
                      </span>
                    </div>
                    <ol>
                      {queue.slice(0, 5).map((item, i) => (
                        <li key={item.id}>
                          <small>{i === 0 ? 'Next' : 'Then'}</small>
                          <span title={item.params?.message}>{queueItemLabel(item)}</span>
                        </li>
                      ))}
                    </ol>
                    {queue.length > 5 && <small className="work-more">+{queue.length - 5} more</small>}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}

        {active.length === 0 && queued.length === 0 && shownTeams.length === 0 && (
          <p className="work-empty work-empty--large">
            Nothing is running or queued. Send a task, launch a team task or start a goal — live progress appears here.
          </p>
        )}
      </div>
    </div>
  );
}
