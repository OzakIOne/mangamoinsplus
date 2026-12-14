import { base64ToBytes } from "@/lib/binary";
import {
  isCbzAddPageRequest,
  isCbzFinishRequest,
  isCbzStartRequest,
  isRevokeBlobUrlRequest,
} from "@/lib/messages";
import { createZip, type ZipFile } from "@/lib/zip";

let files: ZipFile[] = [];

browser.runtime.onMessage.addListener((message: unknown, _sender, sendResponse) => {
  if (isCbzStartRequest(message)) {
    files = [];
    sendResponse({ ok: true });
    return true;
  }

  if (isCbzAddPageRequest(message)) {
    files.push({ name: message.name, bytes: base64ToBytes(message.base64) });
    sendResponse({ ok: true, pages: files.length });
    return true;
  }

  if (isCbzFinishRequest(message)) {
    const url = URL.createObjectURL(new Blob([createZip({ files })], { type: message.mime }));
    files = [];
    sendResponse({ ok: true, url });
    return true;
  }

  if (isRevokeBlobUrlRequest(message)) {
    URL.revokeObjectURL(message.url);
    sendResponse({ ok: true });
    return true;
  }

  return undefined;
});
