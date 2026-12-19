import { Check, Clipboard, Copy, Download, FileCode2, TerminalSquare } from "lucide-react";
import { useState } from "react";

import { JAVA_FILE_NAME, JAVA_SOURCE } from "@/lib/java-source";

const RUN_COMMAND = "javac SmartKioskCheckout.java && java SmartKioskCheckout";

export function SourceExport() {
  const [copied, setCopied] = useState<"java" | "command" | null>(null);

  const copyText = async (text: string, target: "java" | "command") => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(target);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      const succeeded = document.execCommand("copy");
      textarea.remove();
      if (succeeded) setCopied(target);
    }
  };

  const downloadJava = () => {
    const blob = new Blob([JAVA_SOURCE], { type: "text/x-java-source;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = JAVA_FILE_NAME;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <section
      className="mt-8 overflow-hidden rounded-2xl bg-terminal text-terminal-foreground shadow-lg"
      aria-labelledby="pc-export-title"
    >
      <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(340px,0.85fr)]">
        <div className="p-6 sm:p-8">
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.16em] text-terminal-accent">
            <TerminalSquare className="size-4" /> Local PC execution
          </div>
          <h2 id="pc-export-title" className="mt-3 text-2xl font-bold tracking-tight">
            Take the lab to your Windows PC.
          </h2>
          <p className="mt-2 max-w-xl text-sm leading-6 text-terminal-muted">
            Download the complete single-file Java program. It includes the kiosk checkout, full
            hand trace and promo debugger, with no external libraries.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => copyText(JAVA_SOURCE, "java")}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-terminal-line bg-terminal-selection px-4 text-sm font-semibold hover:border-terminal-muted"
            >
              {copied === "java" ? (
                <Check className="size-4 text-terminal-accent" />
              ) : (
                <Copy className="size-4" />
              )}
              {copied === "java" ? "Java source copied" : "Copy SmartKioskCheckout.java"}
            </button>
            <button
              type="button"
              onClick={downloadJava}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-terminal-accent px-4 text-sm font-bold text-terminal hover:opacity-90"
            >
              <Download className="size-4" /> Download SmartKioskCheckout.java
            </button>
          </div>
        </div>

        <div className="border-t border-terminal-line bg-terminal-selection p-6 sm:p-8 lg:border-l lg:border-t-0">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-lg bg-terminal-line">
              <FileCode2 className="size-5 text-terminal-accent" />
            </span>
            <div>
              <p className="font-mono text-sm font-semibold">SmartKioskCheckout.java</p>
              <p className="mt-0.5 text-xs text-terminal-muted">
                Java 8+ · Single file · No dependencies
              </p>
            </div>
          </div>
          <ol className="mt-5 space-y-3 text-xs leading-5 text-terminal-muted">
            <li className="flex gap-3">
              <span className="font-mono text-terminal-accent">01</span> Install a JDK and save the
              downloaded file.
            </li>
            <li className="flex gap-3">
              <span className="font-mono text-terminal-accent">02</span> Open Command Prompt in the
              file’s folder.
            </li>
            <li className="flex gap-3">
              <span className="font-mono text-terminal-accent">03</span> Compile and run with this
              command:
            </li>
          </ol>
          <button
            type="button"
            onClick={() => copyText(RUN_COMMAND, "command")}
            className="group mt-3 flex w-full items-center gap-3 rounded-lg border border-terminal-line bg-terminal p-3 text-left hover:border-terminal-muted"
            aria-label="Copy Windows run command"
          >
            <code className="min-w-0 flex-1 break-all font-mono text-[11px] leading-5 text-terminal-accent">
              {RUN_COMMAND}
            </code>
            {copied === "command" ? (
              <Check className="size-4 shrink-0 text-terminal-accent" />
            ) : (
              <Clipboard className="size-4 shrink-0 text-terminal-muted" />
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
