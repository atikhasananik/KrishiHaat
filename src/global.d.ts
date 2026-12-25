/* eslint-disable @typescript-eslint/no-empty-object-type -- next-intl requires an empty IntlMessages interface extending the message shape. */
import en from "../messages/en.json";

type Messages = typeof en;

/** Type-safe message keys: en.json is the source of truth (ADR-018). */
declare global {
  interface IntlMessages extends Messages {}
}

export {};
