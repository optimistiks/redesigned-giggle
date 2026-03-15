import type { Update } from 'grammy/types';
import { test as baseTest } from 'vitest';

import messageFirstNameOnly from './fixtures/updates/current_tests/message_first_name_only.json';
import messageFullNameAndUsername from './fixtures/updates/current_tests/message_full_name_and_username.json';
import messageReactionAddedEmoji from './fixtures/updates/current_tests/message_reaction_added_emoji.json';
import messageReactionCountEmpty from './fixtures/updates/current_tests/message_reaction_count_empty.json';
import messageReactionCountWithReactions from './fixtures/updates/current_tests/message_reaction_count_with_reactions.json';
import messageReactionCustomEmoji from './fixtures/updates/current_tests/message_reaction_custom_emoji.json';
import messageReactionRemovedEmoji from './fixtures/updates/current_tests/message_reaction_removed_emoji.json';
import messageStickerNoText from './fixtures/updates/current_tests/message_sticker_no_text.json';
import callbackQuery from './fixtures/updates/telegram_docs/callback_query.json';
import chosenInlineQuery from './fixtures/updates/telegram_docs/chosen_inline_query.json';
import editedMessage from './fixtures/updates/telegram_docs/edited_message.json';
import forwardedChannelMessage from './fixtures/updates/telegram_docs/forwarded_channel_message.json';
import forwardedMessage from './fixtures/updates/telegram_docs/forwarded_message.json';
import inlineQuery from './fixtures/updates/telegram_docs/inline_query.json';
import messageWithAudio from './fixtures/updates/telegram_docs/message_with_audio.json';
import messageWithDocument from './fixtures/updates/telegram_docs/message_with_document.json';
import messageWithEntities from './fixtures/updates/telegram_docs/message_with_entities.json';
import messageWithReply from './fixtures/updates/telegram_docs/message_with_reply.json';
import messageWithText from './fixtures/updates/telegram_docs/message_with_text.json';
import voiceMessage from './fixtures/updates/telegram_docs/voice_message.json';

type CurrentTestsUpdates = {
  messageFirstNameOnly: Update;
  messageFullNameAndUsername: Update;
  messageReactionAddedEmoji: Update;
  messageReactionCountEmpty: Update;
  messageReactionCountWithReactions: Update;
  messageReactionCustomEmoji: Update;
  messageReactionRemovedEmoji: Update;
  messageStickerNoText: Update;
};

type TelegramDocsUpdates = {
  callbackQuery: Update;
  chosenInlineQuery: Update;
  editedMessage: Update;
  forwardedChannelMessage: Update;
  forwardedMessage: Update;
  inlineQuery: Update;
  messageWithAudio: Update;
  messageWithDocument: Update;
  messageWithEntities: Update;
  messageWithReply: Update;
  messageWithText: Update;
  voiceMessage: Update;
};

export type UpdatesMap = {
  currentTests: CurrentTestsUpdates;
  telegramDocs: TelegramDocsUpdates;
};

const currentTestsUpdates = {
  messageFirstNameOnly,
  messageFullNameAndUsername,
  messageReactionAddedEmoji,
  messageReactionCountEmpty,
  messageReactionCountWithReactions,
  messageReactionCustomEmoji,
  messageReactionRemovedEmoji,
  messageStickerNoText,
} satisfies CurrentTestsUpdates;

const telegramDocsUpdates = {
  callbackQuery,
  chosenInlineQuery,
  editedMessage,
  forwardedChannelMessage,
  forwardedMessage,
  inlineQuery,
  messageWithAudio,
  messageWithDocument,
  messageWithEntities,
  messageWithReply,
  messageWithText,
  voiceMessage,
} satisfies TelegramDocsUpdates;

export const test = baseTest.extend(
  'updateObjects',
  async (): Promise<UpdatesMap> => ({
    currentTests: currentTestsUpdates,
    telegramDocs: telegramDocsUpdates,
  }),
);
