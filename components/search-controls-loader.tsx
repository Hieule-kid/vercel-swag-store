import { getCategories } from "@/lib/products";
import { SearchControls } from "./search-controls";

/** Categories are cached, so the form's options ship in the static shell. */
export async function SearchControlsLoader() {
  const categories = await getCategories();
  return <SearchControls categories={categories} />;
}
