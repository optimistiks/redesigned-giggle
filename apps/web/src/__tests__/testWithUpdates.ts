import type { Update } from 'grammy/types';
import { test as base } from 'vitest';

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

export type UpdatesMap = {
  currentTests: Record<string, Update>;
  telegramDocs: Record<string, Update>;
};

const currentTestsUpdates: Record<string, Update> = {
  message_first_name_only: messageFirstNameOnly as Update,
  message_full_name_and_username: messageFullNameAndUsername as Update,
  message_reaction_added_emoji: messageReactionAddedEmoji as Update,
  message_reaction_count_empty: messageReactionCountEmpty as Update,
  message_reaction_count_with_reactions:
    messageReactionCountWithReactions as Update,
  message_reaction_custom_emoji: messageReactionCustomEmoji as Update,
  message_reaction_removed_emoji: messageReactionRemovedEmoji as Update,
  message_sticker_no_text: messageStickerNoText as Update,
};

const telegramDocsUpdates: Record<string, Update> = {
  callback_query: callbackQuery as Update,
  chosen_inline_query: chosenInlineQuery as Update,
  edited_message: editedMessage as Update,
  forwarded_channel_message: forwardedChannelMessage as Update,
  forwarded_message: forwardedMessage as Update,
  inline_query: inlineQuery as Update,
  message_with_audio: messageWithAudio as Update,
  message_with_document: messageWithDocument as Update,
  message_with_entities: messageWithEntities as Update,
  message_with_reply: messageWithReply as Update,
  message_with_text: messageWithText as Update,
  voice_message: voiceMessage as Update,
};

export const test = base.extend<{ getUpdates: () => UpdatesMap }>({
  getUpdates: async ({}, provideUpdates) => {
    await provideUpdates(() => ({
      currentTests: currentTestsUpdates,
      telegramDocs: telegramDocsUpdates,
    }));
  },
});
