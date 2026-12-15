import { useSyncExternalStore } from "react";
import { contentVersion, subscribeContent } from "../content/getContent";

/** Changes once, right after the page loads, when this website has saved text edits. Used as a key to redraw. */
export const useContentVersion = (): number => useSyncExternalStore(subscribeContent, contentVersion, () => 0);
