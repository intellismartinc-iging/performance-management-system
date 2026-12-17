"use server";

import { createReviewCycleRequestSchema, idSchema, reviewCycleDetailSchema } from "@pms/shared-types";
import { redirect } from "next/navigation";

import {
  postCreateReviewCycle,
  putUpdateReviewCycle,
} from "@/features/review-cycles/api/review-cycle-requests";
import { launchReviewCycle } from "@/features/review-cycles/services/manage-review-cycle";
import { sendForMessage, type RequestWords } from "@/services/api-send";

type SaveResult = { message: string };

const LOG_IN_AGAIN = "Your session ended. Log in again to save the cycle.";
const COULD_NOT_SAVE = "The cycle could not be saved. Try again.";

const CREATE_WORDS: Omit<RequestWords, "okStatus"> = {
  logInAgain: LOG_IN_AGAIN,
  couldNot: COULD_NOT_SAVE,
  byStatus: { 403: "Only HR administrators can create review cycles." },
};
const UPDATE_WORDS: Omit<RequestWords, "okStatus"> = {
  logInAgain: LOG_IN_AGAIN,
  couldNot: COULD_NOT_SAVE,
  byStatus: {
    403: "Only HR administrators can edit review cycles.",
    404: "This cycle was not found.",
    409: "Only a draft cycle can be edited. Reload the register.",
  },
};

/** The id of a cycle that the create route answers with. */
const createdCycleSchema = reviewCycleDetailSchema.pick({ cycleId: true });

/**
 * Sends a draft to the create route. The body is checked again here: the client check is a
 * convenience. Returns the answer of the API, or the message of why it was not created.
 */
async function postDraft(input: unknown): Promise<{ message: string } | { message: null; created: unknown }> {
  const body = createReviewCycleRequestSchema.safeParse(input);
  if (!body.success) {
    return { message: body.error.issues[0]?.message ?? "Check the cycle and try again." };
  }

  let created: unknown;
  const message = await sendForMessage(
    async (accessToken) => {
      const response = await postCreateReviewCycle(accessToken, body.data);
      created = response?.data;
      return response;
    },
    { ...CREATE_WORDS, okStatus: 201 },
  );
  return message === null ? { message: null, created } : { message };
}

/** Creates a draft cycle. It goes to the register on success, and returns a message when it cannot. */
export async function createReviewCycle(input: unknown): Promise<SaveResult> {
  const saved = await postDraft(input);
  if (saved.message !== null) return { message: saved.message };

  // `redirect` throws, so it stays outside the try block.
  redirect("/review-cycles?saved=draft");
}

/**
 * Creates a draft cycle and launches it: the API has no single call for both. It goes to the
 * register when the cycle is launched. A refused launch opens the saved draft, where the
 * problems are listed. It returns a message only when the draft was not saved.
 */
export async function createAndLaunchReviewCycle(input: unknown): Promise<SaveResult> {
  const saved = await postDraft(input);
  if (saved.message !== null) return { message: saved.message };

  const cycle = createdCycleSchema.safeParse(saved.created);
  // The draft exists: a message here would invite a second save of the same cycle.
  if (!cycle.success) redirect("/review-cycles?saved=draft");

  // A launch redirects on success, so what comes back is a refusal.
  await launchReviewCycle(cycle.data.cycleId);
  redirect(`/review-cycles/${cycle.data.cycleId}/edit?launch=refused`);
}

/** Replaces a draft: the same checks as the create, and the id is checked too. */
export async function updateReviewCycle(cycleId: string, input: unknown): Promise<SaveResult> {
  if (!idSchema.safeParse(cycleId).success) return { message: "This cycle was not found." };
  const body = createReviewCycleRequestSchema.safeParse(input);
  if (!body.success) {
    return { message: body.error.issues[0]?.message ?? "Check the cycle and try again." };
  }

  const message = await sendForMessage((accessToken) => putUpdateReviewCycle(accessToken, cycleId, body.data), {
    ...UPDATE_WORDS,
    okStatus: 200,
  });
  if (message !== null) return { message };

  redirect("/review-cycles?saved=updated");
}
