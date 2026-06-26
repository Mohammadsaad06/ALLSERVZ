// 1. Add a text index on your schema
serviceSchema.index({
  title: "text",
  description: "text",
  category: "text"
});

// 2. Fallback to regex for partial matching
async function searchServices(q, page = 1, limit = 20) {
  let results = await Service
    .find({ $text: { $search: q } }, { score: { $meta: "textScore" } })
    .sort({ score: { $meta: "textScore" } })
    .skip((page - 1) * limit)
    .limit(limit)
    .lean({ virtuals: true });

  if (results.length === 0) {
    const regex = new RegExp(q.replace(/[-\/\\^$*+?.()|[\]{}]/g, "\\$&"), "i");
    results = await Service
      .find({ title: regex })
      .limit(limit)
      .lean({ virtuals: true });
  }
  return results;
}
