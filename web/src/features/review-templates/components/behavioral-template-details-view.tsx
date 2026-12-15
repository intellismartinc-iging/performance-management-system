"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { ChevronLeftIcon } from "lucide-react";
import type { BehavioralTemplateTreeResponseDto, TemplateVersionDto } from "@pms/shared-types";

import { StatusBadge } from "@/components/atoms/status-badge";
import { ConfirmationDialog } from "@/components/molecules/confirmation-dialog";
import { PageHeader } from "@/components/molecules/page-header";
import { PinnedBody } from "@/components/molecules/pinned-body";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button, buttonVariants } from "@/components/ui/button";
import { BEHAVIORAL_TEMPLATE_PATH } from "@/constants/behavioral-template-path";
import {
  BEHAVIORAL_TEMPLATE_CATEGORY_LABELS,
  TEMPLATE_VERSION_STATUS_LABELS,
  TEMPLATE_VERSION_STATUS_TONES,
} from "@/constants/domain-labels";
import { BehavioralTemplateDetailsBody } from "@/features/review-templates/components/behavioral-template-details-body";
import { fromBehavioralTemplateTree } from "@/features/review-templates/services/behavioral-template-editor-state";
import { useTemplateVersionHistory } from "@/features/review-templates/components/template-version-history";
import { PUBLISH_CONFIRMATION } from "@/features/review-templates/services/publish-confirmation";
import { publishBehavioralTemplate } from "@/features/review-templates/services/manage-behavioral-template";

/**
 * The details page: the template to read. A draft says so, and offers Edit Draft and Publish
 * Template. A published template offers Edit Template: the edit publishes its next version, and
 * the published version stays as it is. An older version offers nothing.
 */
interface BehavioralTemplateDetailsViewProps {
  tree: BehavioralTemplateTreeResponseDto;
  shownVersion?: number;
  versions?: readonly TemplateVersionDto[];
}

export function BehavioralTemplateDetailsView({ tree, shownVersion, versions }: BehavioralTemplateDetailsViewProps) {
  const [message, setMessage] = useState("");
  const [asking, setAsking] = useState(false);
  const [isPending, startTransition] = useTransition();
  const { templateId, status, currentVersion } = tree.template;
  const template = fromBehavioralTemplateTree(tree);
  const editHref = `${BEHAVIORAL_TEMPLATE_PATH}/${templateId}/edit`;
  const isDraft = status === "draft" && !shownVersion;

  const history = useTemplateVersionHistory({ versions, href: `${BEHAVIORAL_TEMPLATE_PATH}/${templateId}`, shownVersion });

  function publish() {
    setMessage("");
    startTransition(async () => {
      // A success redirects, so a result here is always a failure message.
      setMessage((await publishBehavioralTemplate(templateId)).message);
    });
  }

  const actions = shownVersion ? null : status === "draft" ? (
    <>
      <Link href={editHref} className={buttonVariants({ variant: "outline", className: "min-h-pms-touch" })}>
        Edit Draft
      </Link>
      <Button type="button" className="min-h-pms-touch" disabled={isPending} onClick={() => setAsking(true)}>
        Publish Template
      </Button>
    </>
  ) : (
    <Link href={editHref} className={buttonVariants({ className: "min-h-pms-touch px-6" })}>
      Edit Template
    </Link>
  );

  return (
    // As in the design: the header takes the width of the page and stays in place, and the cards
    // scroll in a column under it, as on the listing pages.
    <div className="grid w-full min-w-0 gap-10 px-pms-gutter py-6 pinned:flex pinned:h-full pinned:flex-col pinned:gap-4 pinned:pb-0">
      <div data-slot="record-header" className="flex min-w-0 flex-wrap items-center justify-between gap-4">
        <div className="grid min-w-0 gap-1">
          <Link
            href={BEHAVIORAL_TEMPLATE_PATH}
            className="inline-flex min-h-pms-touch w-fit items-center gap-1 rounded-pms-control text-pms-label text-primary"
          >
            <ChevronLeftIcon aria-hidden="true" className="size-4" />
            Back to Behavioral Assessment Templates
          </Link>
          <PageHeader
            title="Behavioral Assessment Template Details"
            description={
              <span className="inline-flex flex-wrap items-center gap-2">
                <span>{`Version ${shownVersion ?? currentVersion} · ${BEHAVIORAL_TEMPLATE_CATEGORY_LABELS[template.category]}`}</span>
                {isDraft && <StatusBadge label={TEMPLATE_VERSION_STATUS_LABELS.draft} tone={TEMPLATE_VERSION_STATUS_TONES.draft} />}
              </span>
            }
          />
        </div>
        {(history.button || actions) && <div className="flex min-w-0 flex-wrap items-center gap-2">{history.button}{actions}</div>}
      </div>
      {/* Beside the header that holds Publish Template: in the scrolled body it can be out of sight. */}
      {message && (
        <Alert variant="destructive" role="alert" className="mx-auto w-full max-w-pms-detail">
          <AlertDescription>{message}</AlertDescription>
        </Alert>
      )}
      <div className="flex min-w-0 pinned:min-h-0 pinned:flex-1">
        <div className="min-w-0 flex-1 pinned:flex pinned:flex-col">
          <PinnedBody label="Template details">
            <div data-slot="record-body" className="mx-auto grid w-full min-w-0 max-w-pms-detail gap-5 pinned:pt-4">
              <BehavioralTemplateDetailsBody template={template} />
            </div>
          </PinnedBody>
        </div>
        {history.panel}
      </div>
      <ConfirmationDialog
        open={asking}
        title={PUBLISH_CONFIRMATION.title}
        description={PUBLISH_CONFIRMATION.description}
        confirmLabel={PUBLISH_CONFIRMATION.confirmLabel}
        onClose={() => setAsking(false)}
        onConfirm={() => {
          setAsking(false);
          publish();
        }}
      />
    </div>
  );
}
