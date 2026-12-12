import { formatDate } from '../../utils/format.js';

// Tells the lister what the moderators decided and why (FR-064, FR-065).
// Only the latest decision is stored on the listing; the full history is in
// the server's audit log.
const MESSAGES = {
  changes_requested: ['alert--info', 'Changes requested', 'Update the listing, then submit it again.'],
  rejected: ['alert--error', 'Rejected', 'Rejected listings cannot be resubmitted. Contact support if you think this is a mistake.'],
  removed: ['alert--error', 'Removed by EstateHub', 'Contact support if you have questions.'],
};

export default function ModerationNote({ property }) {
  const { status, moderation = {}, pausedBy } = property;
  let message = MESSAGES[status];
  if (status === 'paused' && pausedBy === 'admin') {
    message = ['alert--error', 'Paused by EstateHub', 'Only EstateHub can resume it. Contact support.'];
  }
  if (!message) return null;

  const [tone, heading, next] = message;
  return (
    <div className={`alert ${tone} moderation-note`}>
      <strong>{heading}</strong>
      {moderation.decidedAt && <span className="small"> · {formatDate(moderation.decidedAt)}</span>}
      {moderation.reason && <p className="moderation-note__reason">“{moderation.reason}”</p>}
      <p className="small">{next}</p>
    </div>
  );
}
