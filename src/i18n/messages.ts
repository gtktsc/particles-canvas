import { enMessages } from "@/i18n/messages/en";
import type { AppMessages, Language } from "@/i18n/types";

export const DEFAULT_LANGUAGE: Language = "en";
export const DEFAULT_MESSAGES: AppMessages = enMessages;

/** The site is English-only; the catalog is plain data shared by server and client code. */
export const messages: AppMessages = DEFAULT_MESSAGES;
