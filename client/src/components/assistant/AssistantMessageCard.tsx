import { BookOpen, Check, ChevronDown, ChevronUp, Copy, RefreshCw, ShieldAlert } from 'lucide-react';
import { useState } from 'react';

import { GoogleSparkleMark } from '@/components/illustrations/GoogleAirIllustrations';
import { AgentTracePill } from '@/components/shared/AgentTracePill';
import { AqiBadge } from '@/components/shared/AqiBadge';
import { ChatMarkdown } from '@/components/shared/ChatMarkdown';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { logNonFatalError } from '@/lib/logger';
import type { ChatMessageItem } from '@/models/chat.model';

interface AssistantMessageCardProps {
  msg: ChatMessageItem;
  onFollowUpClick: (prompt: string) => void;
  onRegenerate?: () => void;
  disabled: boolean;
}

export function AssistantMessageCard({
  msg,
  onFollowUpClick,
  onRegenerate,
  disabled,
}: AssistantMessageCardProps) {
  const [citationsOpen, setCitationsOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(msg.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch (err) {
      logNonFatalError('AssistantMessageCard.copy', err);
    }
  }

  return (
    <div className="flex justify-start">
      <div className="cloud-card w-full max-w-[95%] space-y-3 rounded-3xl rounded-tl-lg border border-white/80 bg-white/95 p-4 backdrop-blur-sm sm:max-w-[86%] sm:p-5 dark:border-white/[0.09] dark:bg-[#1E1F20]/95">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1A73E8] dark:text-[#8AB4F8]">
            <GoogleSparkleMark className="h-4 w-4" />
            BreathWiseAI
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            {msg.environmentalSnapshot ? (
              <AqiBadge
                category={msg.environmentalSnapshot.category}
                aqi={msg.environmentalSnapshot.aqi}
              />
            ) : null}
            {msg.fallbackMode ? <Badge variant="neutral">Verified Guidelines</Badge> : null}
          </div>
        </div>

        {msg.medicalEscalationRequired ? (
          <Alert variant="danger" className="py-2.5 text-xs">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <div>
              <p className="font-semibold">Seek Qualified Medical Care Promptly</p>
              <p>
                BreathWiseAI cannot diagnose or prescribe medication. Follow official local
                advisories or contact medical/emergency services for acute symptoms.
              </p>
            </div>
          </Alert>
        ) : null}

        <ChatMarkdown content={msg.content} />

        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
          <AgentTracePill trace={msg.agentTrace} />
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => void handleCopy()}
              aria-label="Copy response"
              className="inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium text-[#5F6368] transition-colors hover:bg-[#F1F3F4] hover:text-[#202124] dark:text-[#9AA0A6] dark:hover:bg-white/[0.08] dark:hover:text-[#E3E3E3]"
            >
              {copied ? (
                <>
                  <Check className="h-3 w-3 text-[#34A853] dark:text-[#81C995]" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" aria-hidden="true" />
                  <span>Copy</span>
                </>
              )}
            </button>
            {onRegenerate ? (
              <button
                type="button"
                disabled={disabled}
                onClick={onRegenerate}
                aria-label="Regenerate response"
                className="inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium text-[#5F6368] transition-colors hover:bg-[#F1F3F4] hover:text-[#1A73E8] disabled:opacity-40 dark:text-[#9AA0A6] dark:hover:bg-white/[0.08] dark:hover:text-[#8AB4F8]"
              >
                <RefreshCw className="h-3 w-3" aria-hidden="true" />
                <span>Regenerate</span>
              </button>
            ) : null}
          </div>
        </div>

        {msg.citations.length > 0 ? (
          <div className="border-t border-[#E8EAED] pt-2.5 dark:border-white/[0.08]">
            <button
              type="button"
              onClick={() => setCitationsOpen((prev) => !prev)}
              className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[#5F6368] hover:text-[#202124] dark:text-[#9AA0A6] dark:hover:text-[#E3E3E3]"
            >
              <BookOpen className="h-3.5 w-3.5 text-[#34A853] dark:text-[#81C995]" />
              <span>
                {msg.citations.length} verified source{msg.citations.length === 1 ? '' : 's'} used
              </span>
              {citationsOpen ? (
                <ChevronUp className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
            </button>

            {citationsOpen ? (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {msg.citations.map((c) => (
                  <Badge key={c.docId} variant="outline">
                    {c.title} · {c.sourceAuthority}
                  </Badge>
                ))}
              </div>
            ) : null}
          </div>
        ) : null}

        {msg.followUpSuggestions.length > 0 ? (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {msg.followUpSuggestions.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                disabled={disabled}
                onClick={() => onFollowUpClick(suggestion)}
                className="cursor-pointer rounded-full border border-[#4285F4]/25 bg-[#4285F4]/[0.08] px-3 py-1.5 text-left text-xs font-medium text-[#1A73E8] transition-colors hover:bg-[#4285F4]/15 disabled:opacity-50 dark:border-[#8AB4F8]/25 dark:bg-[#8AB4F8]/12 dark:text-[#8AB4F8] dark:hover:bg-[#8AB4F8]/20"
              >
                {suggestion}
              </button>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
