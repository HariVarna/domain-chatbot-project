import crypto from 'node:crypto';
import type { DatabaseSync } from 'node:sqlite';
import type {
  ChatMessage,
  ChatMessageMetadata,
  Conversation,
  ConversationWithMessages,
  MessageRole,
} from '@gamenexus/shared';

interface ConversationRow {
  id: string;
  title: string;
  created_at: string;
  updated_at: string;
  message_count?: number;
  last_message_preview?: string | null;
}

interface MessageRow {
  id: string;
  conversation_id: string;
  role: MessageRole;
  content: string;
  metadata_json: string | null;
  created_at: string;
}

function mapConversation(row: ConversationRow): Conversation {
  return {
    id: row.id,
    title: row.title,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    ...(typeof row.message_count === 'number' ? { messageCount: row.message_count } : {}),
    ...(row.last_message_preview ? { lastMessagePreview: row.last_message_preview } : {}),
  };
}

function parseMetadata(raw: string | null): ChatMessageMetadata | undefined {
  if (!raw) return undefined;
  try {
    return JSON.parse(raw) as ChatMessageMetadata;
  } catch {
    return undefined;
  }
}

function mapMessage(row: MessageRow): ChatMessage {
  const metadata = parseMetadata(row.metadata_json);
  return {
    id: row.id,
    conversationId: row.conversation_id,
    role: row.role,
    content: row.content,
    createdAt: row.created_at,
    ...(metadata ? { metadata } : {}),
  };
}

export class ChatRepository {
  constructor(private readonly db: DatabaseSync) {}

  createConversation(title = 'New Gaming Session'): Conversation {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    this.db
      .prepare(
        `INSERT INTO conversations (id, title, created_at, updated_at)
         VALUES (?, ?, ?, ?)`
      )
      .run(id, title, now, now);

    return {
      id,
      title,
      createdAt: now,
      updatedAt: now,
      messageCount: 0,
    };
  }

  listConversations(): Conversation[] {
    const rows = this.db
      .prepare(
        `SELECT
           c.id,
           c.title,
           c.created_at,
           c.updated_at,
           COUNT(m.id) AS message_count,
           (
             SELECT m2.content
             FROM messages m2
             WHERE m2.conversation_id = c.id
             ORDER BY m2.created_at DESC, m2.rowid DESC
             LIMIT 1
           ) AS last_message_preview
         FROM conversations c
         LEFT JOIN messages m ON m.conversation_id = c.id
         GROUP BY c.id
         ORDER BY c.updated_at DESC, c.rowid DESC`
      )
      .all() as unknown as ConversationRow[];

    return rows.map((row) => ({
      ...mapConversation(row),
      lastMessagePreview: row.last_message_preview
        ? row.last_message_preview.slice(0, 90)
        : undefined,
    }));
  }

  getConversationById(id: string): Conversation | null {
    const row = this.db
      .prepare(
        `SELECT id, title, created_at, updated_at
         FROM conversations
         WHERE id = ?`
      )
      .get(id) as unknown as ConversationRow | undefined;

    return row ? mapConversation(row) : null;
  }

  getConversationWithMessages(id: string): ConversationWithMessages | null {
    const conversation = this.getConversationById(id);
    if (!conversation) return null;

    const messageRows = this.db
      .prepare(
        `SELECT id, conversation_id, role, content, metadata_json, created_at
         FROM messages
         WHERE conversation_id = ?
         ORDER BY created_at ASC, rowid ASC`
      )
      .all(id) as unknown as MessageRow[];

    return {
      conversation: {
        ...conversation,
        messageCount: messageRows.length,
      },
      messages: messageRows.map(mapMessage),
    };
  }

  addMessage(
    conversationId: string,
    role: MessageRole,
    content: string,
    metadata?: ChatMessageMetadata
  ): ChatMessage {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const metadataJson = metadata ? JSON.stringify(metadata) : null;

    this.db
      .prepare(
        `INSERT INTO messages (id, conversation_id, role, content, metadata_json, created_at)
         VALUES (?, ?, ?, ?, ?, ?)`
      )
      .run(id, conversationId, role, content, metadataJson, now);

    this.db
      .prepare(`UPDATE conversations SET updated_at = ? WHERE id = ?`)
      .run(now, conversationId);

    return {
      id,
      conversationId,
      role,
      content,
      createdAt: now,
      ...(metadata ? { metadata } : {}),
    };
  }

  updateConversationTitle(id: string, title: string): void {
    this.db
      .prepare(`UPDATE conversations SET title = ?, updated_at = ? WHERE id = ?`)
      .run(title, new Date().toISOString(), id);
  }

  deleteConversation(id: string): boolean {
    const result = this.db.prepare(`DELETE FROM conversations WHERE id = ?`).run(id);
    return Number(result.changes) > 0;
  }
}
