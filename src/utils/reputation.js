const getVotePoints = (type, targetType) => {
  if (type === "UPVOTE") {
    return targetType === "QUESTION" ? 5 : 10;
  }

  return -2;
};

const updateAuthorReputation = async (
  tx,
  authorId,
  oldVoteType,
  newVoteType,
  targetType
) => {
  const oldPoints = oldVoteType
    ? getVotePoints(oldVoteType, targetType)
    : 0;

  const newPoints = newVoteType
    ? getVotePoints(newVoteType, targetType)
    : 0;

  const difference = newPoints - oldPoints;

  if (difference !== 0) {
    await tx.user.update({
      where: { id: authorId },
      data: {
        reputation: { increment: difference }
      }
    });
  }
};

module.exports = {
  getVotePoints,
  updateAuthorReputation
};
