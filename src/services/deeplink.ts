export function buildMessageLink(messageId: string): string {
  return `flappymsg://message/${encodeURIComponent(messageId)}`;
}

export function buildLockedLink(messageId: string): string {
  return `flappymsg://locked/${encodeURIComponent(messageId)}`;
}

export type LockedPayload = {
  content: string;
  targetScore: number;
  createdAt: string;
};

export function buildLockedPayloadLink(payload: LockedPayload): string {
  const json = JSON.stringify(payload);
  const b64 = Buffer.from(json, 'utf8').toString('base64url');
  return `flappymsg://locked?m=${b64}`;
}

export function parseLockedPayloadLinkParam(param?: string | null): LockedPayload | undefined {
  if (!param) return undefined;
  try {
    const json = Buffer.from(param, 'base64url').toString('utf8');
    const obj = JSON.parse(json) as LockedPayload;
    if (typeof obj.content === 'string' && typeof obj.targetScore === 'number') {
      return obj;
    }
  } catch {}
  return undefined;
} 