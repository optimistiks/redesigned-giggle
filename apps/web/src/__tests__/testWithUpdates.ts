import type { Update } from 'grammy/types';
import { test as baseTest } from 'vitest';

import messageFirstNameOnly from './fixtures/updates/current_tests/messageFirstNameOnly.json';
import messageFullNameAndUsername from './fixtures/updates/current_tests/messageFullNameAndUsername.json';
import messageReactionAddedEmoji from './fixtures/updates/current_tests/messageReactionAddedEmoji.json';
import messageReactionCountEmpty from './fixtures/updates/current_tests/messageReactionCountEmpty.json';
import messageReactionCountWithReactions from './fixtures/updates/current_tests/messageReactionCountWithReactions.json';
import messageReactionCustomEmoji from './fixtures/updates/current_tests/messageReactionCustomEmoji.json';
import messageReactionRemovedEmoji from './fixtures/updates/current_tests/messageReactionRemovedEmoji.json';
import messageStickerNoText from './fixtures/updates/current_tests/messageStickerNoText.json';
import messageStreamCommand from './fixtures/updates/current_tests/messageStreamCommand.json';
import myChatMemberStatusChanged from './fixtures/updates/current_tests/myChatMemberStatusChanged.json';
import callbackQuery from './fixtures/updates/telegram_docs/callbackQuery.json';
import chosenInlineQuery from './fixtures/updates/telegram_docs/chosenInlineQuery.json';
import editedMessage from './fixtures/updates/telegram_docs/editedMessage.json';
import forwardedChannelMessage from './fixtures/updates/telegram_docs/forwardedChannelMessage.json';
import forwardedMessage from './fixtures/updates/telegram_docs/forwardedMessage.json';
import inlineQuery from './fixtures/updates/telegram_docs/inlineQuery.json';
import messageWithAudio from './fixtures/updates/telegram_docs/messageWithAudio.json';
import messageWithDocument from './fixtures/updates/telegram_docs/messageWithDocument.json';
import messageWithEntities from './fixtures/updates/telegram_docs/messageWithEntities.json';
import messageWithReply from './fixtures/updates/telegram_docs/messageWithReply.json';
import messageWithText from './fixtures/updates/telegram_docs/messageWithText.json';
import voiceMessage from './fixtures/updates/telegram_docs/voiceMessage.json';

type CurrentTestsUpdates = {
  messageFirstNameOnly: Update;
  messageFullNameAndUsername: Update;
  messageReactionAddedEmoji: Update;
  messageReactionCountEmpty: Update;
  messageReactionCountWithReactions: Update;
  messageReactionCustomEmoji: Update;
  messageReactionRemovedEmoji: Update;
  messageStickerNoText: Update;
  messageStreamCommand: Update;
  myChatMemberStatusChanged: Update;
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
  messageStreamCommand,
  myChatMemberStatusChanged,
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
