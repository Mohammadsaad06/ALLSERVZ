import Service from "../models/servicesSchema.js";
import ExpressError from "../utils/ExpressError.js";

/**
 * Map category slugs to user-friendly display names.
 */
export const CATEGORY_DISPLAY_NAMES = {
  "washing-machine": "Washing Machine Services",
  ac: "AC Services",
  plumbing: "Plumbing Services",
  painting: "Painting Services",
  "kitchen-appliance": "Kitchen Appliance Services",
  "water-tank": "Water Tank Services",
  "sofa-cleaning": "Sofa Cleaning Services",
  carpentry: "Carpentry Services",
  // Add more categories as needed
};

/**
 * List all services for a given category slug.
 * Route: GET /services/category/:category
 */
export async function listCategoryServices(req, res, next) {
  try {
    const { category } = req.params;
    const services = await Service.find({ category }).lean();

    const displayName = CATEGORY_DISPLAY_NAMES[category] || category;
    res.render("listings/services-page", {
      allServices: services, // for grouping
      displayName, // unused but fine
      category,
      CATEGORY_DISPLAY_NAMES, // pass this for pretty category names
    });
  } catch (err) {
    next(err);
  }
}

/**
 * Escape regex special characters from search input
 */
function escapeRegex(text) {
  return text.replace(/[-\/\\^$*+?.()|[\]{}]/g, "\\$&");
}

/**
 * Search services by keyword using MongoDB full-text + fallback.
 * Usage: Called in /search route
 */
export async function searchServices(q, page = 1, limit = 20) {
  if (!q || typeof q !== "string" || !q.trim()) {
    throw new ExpressError(400, "Search query is required");
  }

  const skip = (page - 1) * limit;

  // 1. Primary: full-text search
  let results = await Service.find(
    { $text: { $search: q } },
    { score: { $meta: "textScore" } }
  )
    .sort({ score: { $meta: "textScore" } })
    .skip(skip)
    .limit(limit)
    .lean({ virtuals: true });

  // 2. Fallback: title regex
  if (results.length === 0) {
    const escaped = escapeRegex(q);
    const regex = new RegExp(escaped, "i");

    results = await Service.find({ title: regex })
      .skip(skip)
      .limit(limit)
      .lean({ virtuals: true });
  }

  // 3. Fallback: category match
  if (results.length === 0) {
    results = await Service.find({ category: q.toLowerCase() })
      .skip(skip)
      .limit(limit)
      .lean({ virtuals: true });
  }

  // 4. Still nothing
  if (results.length === 0) {
    throw new ExpressError(404, `No services found for "${q}"`);
  }

  return {
    page,
    limit,
    results,
    count: results.length,
  };
}

/**
 * Show details of a single service.
 * Route: GET /services/detail/:slug
 */
export async function showService(req, res, next) {
  try {
    const { slug } = req.params;

    const service = await Service.findOne({ slug }).lean({ virtuals: true });

    if (!service) {
      throw new ExpressError(404, "Service not found");
    }

    res.render("listings/showpage", { service });
  } catch (err) {
    next(err);
  }
}
