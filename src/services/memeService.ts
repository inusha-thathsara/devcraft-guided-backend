import { AntiBoredomMeme } from '../models/AntiBoredomMeme';
import { MemeTriggerLog } from '../models/MemeTriggerLog';
import type { AuthUser } from '../middleware/auth';

export interface ContextualMemeInput {
  projectId: string;
  stepId: string;
  technologies: string[];
  failedRuleIds: string[];
  triggerReason: 'consecutive_failures' | 'fatigue_timer';
  consecutiveFails: number;
  sessionMinutes: number;
}

function formatUpvotes(count: number): string {
  if (count >= 1000) return `${(count / 1000).toFixed(1)}k upvotes`;
  return `${count} upvotes`;
}

export async function getPersonalizedMeme(
  user: AuthUser,
  input: ContextualMemeInput
) {
  const recentLogs = await MemeTriggerLog.find({ userId: user.userId })
    .sort({ triggeredAt: -1 })
    .limit(5)
    .lean();

  const recentlyShownIds = new Set(recentLogs.map((l) => l.memeId));
  const allMemes = await AntiBoredomMeme.find().lean();

  if (allMemes.length === 0) {
    return null;
  }

  const techSet = new Set(input.technologies.map((t) => t.toLowerCase()));
  const failedSet = new Set(input.failedRuleIds.map((r) => r.toLowerCase()));

  const scored = allMemes.map((meme) => {
    let score = recentlyShownIds.has(meme.memeId) ? -10 : 10;

    for (const cat of meme.categories) {
      if (techSet.has(cat.toLowerCase())) score += 5;
    }
    for (const tag of meme.triggerTags) {
      if (tag === input.triggerReason) score += 4;
      if (failedSet.has(tag.toLowerCase())) score += 8;
    }

    return { meme, score };
  });

  scored.sort((a, b) => b.score - a.score);
  const chosen = scored[0].meme;

  const topic = input.technologies[0] || 'MERN';
  const caption = chosen.captionTemplate
    .replace(/\{\{firstName\}\}/g, user.firstName)
    .replace(/\{\{username\}\}/g, user.username)
    .replace(/\{\{topic\}\}/g, topic)
    .replace(/\{\{fails\}\}/g, String(Math.max(1, input.consecutiveFails)));

  await MemeTriggerLog.create({
    userId: user.userId,
    memeId: chosen.memeId,
    projectSlug: input.projectId,
    stepId: input.stepId,
    triggerReason: input.triggerReason,
    userReaction: 'shown',
  });

  return {
    id: chosen.memeId,
    subreddit: chosen.subreddit,
    author: chosen.author,
    timeAgo: chosen.timeAgo,
    caption,
    codeLines: chosen.codeLines,
    imageUrl: chosen.imageUrl,
    upvotes: formatUpvotes(chosen.upvotesCount),
    upvotesCount: chosen.upvotesCount,
    commentsCount: chosen.commentsCount,
    triggerReason: input.triggerReason,
  };
}

export async function recordMemeReaction(
  userId: string,
  memeId: string,
  reaction: 'dismiss' | 'snooze' | 'upvote',
  context: { projectId: string; stepId: string; triggerReason: 'consecutive_failures' | 'fatigue_timer' }
) {
  await MemeTriggerLog.create({
    userId,
    memeId,
    projectSlug: context.projectId,
    stepId: context.stepId,
    triggerReason: context.triggerReason,
    userReaction: reaction,
  });

  if (reaction === 'upvote') {
    const updated = await AntiBoredomMeme.findOneAndUpdate(
      { memeId },
      { $inc: { upvotesCount: 1 } },
      { new: true }
    ).lean();
    return { recorded: true, upvotesCount: updated?.upvotesCount };
  }

  return { recorded: true };
}
