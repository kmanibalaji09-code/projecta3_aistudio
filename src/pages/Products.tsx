import { useEffect, useState, useRef } from "react";
import { Plus, Star, Pencil, Eye, EyeOff, Trash2, Upload, Link2, X, Image as ImageIcon, Sparkles } from "lucide-react";
import { Layout } from "../components/Layout";
import { ProductThumb } from "../components/ProductThumb";
import { Badge } from "../components/Badge";
import { products as initialProducts } from "../data/mockData";
import type { Product } from "../types";
import { createProductApi, deleteProductApi, listProductsApi, publishProductApi, updateProductApi } from "../services/apiClient";

export function Products() {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Form State
  const [formTitle, setFormTitle] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [formCategory, setFormCategory] = useState("Audio");
  const [formPrice, setFormPrice] = useState("4999");
  const [formImageMode, setFormImageMode] = useState<"file" | "url">("file");
  const [formImageUrl, setFormImageUrl] = useState("");
  const [previewImage, setPreviewImage] = useState<string>("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    listProductsApi()
      .then((items) => setProducts(items.map((item) => ({
        id: item.id,
        name: item.title,
        description: item.description,
        category: item.category,
        price: item.price,
        image: item.image_url || item.id,
        features: [],
        status: item.status,
        createdAt: item.created_at,
        rating: item.rating,
        reviewCount: 0,
      }))))
      .catch(() => undefined);
  }, []);

  const handleOpenCreate = () => {
    setEditingProduct(null);
    setFormTitle("");
    setFormDescription("");
    setFormCategory("Audio");
    setFormPrice("4999");
    setFormImageUrl("");
    setPreviewImage("");
    setShowAddModal(true);
  };

  const handleOpenEdit = (p: Product) => {
    setEditingProduct(p);
    setFormTitle(p.name);
    setFormDescription(p.description);
    setFormCategory(p.category);
    setFormPrice(String(p.price));
    setFormImageUrl(p.image.startsWith("http") ? p.image : "");
    setPreviewImage(p.image);
    setShowAddModal(true);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check size limit (< 5MB)
    if (file.size > 5 * 1024 * 1024) {
      window.alert("Please choose an image under 5MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      setPreviewImage(dataUrl);
      setFormImageUrl(dataUrl);
    };
    reader.readAsDataURL(file);
  };

  const handleDropFile = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (!file || !file.type.startsWith("image/")) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      setPreviewImage(dataUrl);
      setFormImageUrl(dataUrl);
    };
    reader.readAsDataURL(file);
  };

  const toggleStatus = async (product: Product) => {
    try {
      const result = await publishProductApi(product.id, product.status !== "PUBLISHED");
      setProducts((prev) => prev.map((item) => item.id === product.id ? { ...item, status: result.status } : item));
    } catch (error) {
      window.alert(error instanceof Error ? error.message : "Unable to update product status.");
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const title = formTitle.trim();
    const price = Number(formPrice);
    if (!title || !Number.isFinite(price) || price < 0) {
      window.alert("Please enter a valid title and price.");
      return;
    }

    const finalImage = previewImage.trim() || (formImageMode === "url" ? formImageUrl.trim() : "") || "headphones";

    setIsSubmitting(true);
    try {
      if (editingProduct) {
        const result = await updateProductApi(editingProduct.id, {
          title,
          description: formDescription,
          price,
          category: formCategory,
          image_url: finalImage,
        });
        setProducts((prev) => prev.map((item) => item.id === editingProduct.id ? {
          ...item,
          name: result.title,
          description: result.description,
          price: result.price,
          category: result.category,
          image: result.image_url || finalImage,
        } : item));
      } else {
        const result = await createProductApi({
          title,
          description: formDescription,
          price,
          category: formCategory,
          image_url: finalImage,
        });
        setProducts((prev) => [...prev, {
          id: result.id,
          name: result.title,
          description: result.description,
          category: result.category,
          price: result.price,
          image: result.image_url || finalImage,
          features: ["Sentinel AI Diagnostic Ready", "Over-The-Air Telemetry Enabled"],
          status: result.status,
          createdAt: result.created_at,
          rating: result.rating,
          reviewCount: 0,
        }]);
      }
      setShowAddModal(false);
    } catch (error) {
      window.alert(error instanceof Error ? error.message : "Unable to save product.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const deleteSelected = async () => {
    if (selectedIds.length === 0) return;
    if (!window.confirm(`Are you sure you want to delete ${selectedIds.length} product(s)?`)) return;
    try {
      await Promise.all(selectedIds.map(deleteProductApi));
      setProducts((prev) => prev.filter((product) => !selectedIds.includes(product.id)));
      setSelectedIds([]);
    } catch (error) {
      window.alert(error instanceof Error ? error.message : "Unable to delete products.");
    }
  };

  return (
    <Layout title="Product Catalog & Inventory" subtitle="Manage e-commerce products, telemetry profiles, and pricing in Indian Rupees (₹)">
      <div className="mb-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-accent-50 px-3 py-1 text-xs font-bold text-accent-700 border border-accent-200">
            {products.length} Active Catalog Items
          </span>
          <span className="text-xs text-ink-500 font-medium">Currency: INR (₹)</span>
        </div>

        <div className="flex items-center gap-2">
          {selectedIds.length > 0 && (
            <button
              onClick={deleteSelected}
              className="flex items-center gap-1.5 rounded-xl border border-critical-200 bg-critical-50 px-3.5 py-2 text-xs font-bold text-critical-700 hover:bg-critical-100 transition-colors"
            >
              <Trash2 size={14} />
              <span>Delete selected ({selectedIds.length})</span>
            </button>
          )}
          <button
            onClick={handleOpenCreate}
            className="focus-ring flex items-center gap-2 rounded-xl bg-accent-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-accent-700 transition-colors"
          >
            <Plus size={16} />
            <span>Add New Product</span>
          </button>
        </div>
      </div>

      {/* Modal / Dialog for Add & Edit Product */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs animate-in fade-in">
          <div className="relative w-full max-w-xl rounded-2xl bg-white p-6 shadow-2xl border border-ink-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-ink-100 pb-3 mb-4">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-50 text-accent-600 border border-accent-200">
                  <Sparkles size={16} />
                </div>
                <h3 className="text-base font-bold text-ink-900">
                  {editingProduct ? "Edit Product Details" : "Add New Hardware Product"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="rounded-lg p-1.5 text-ink-400 hover:bg-ink-100 hover:text-ink-700"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4">
              {/* Product Name */}
              <div>
                <label className="block text-xs font-bold text-ink-700 mb-1">
                  Product Name *
                </label>
                <input
                  type="text"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="e.g. Smart Wireless ANC Headphones Pro"
                  required
                  className="focus-ring w-full rounded-xl border border-ink-200 px-3.5 py-2.5 text-sm text-ink-900"
                />
              </div>

              {/* Category & Price in INR */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-ink-700 mb-1">
                    Category
                  </label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="focus-ring w-full rounded-xl border border-ink-200 bg-white px-3 py-2.5 text-sm text-ink-900"
                  >
                    <option value="Audio">Audio & Acoustics</option>
                    <option value="Wearables">Wearables & Fitness</option>
                    <option value="Accessories">Power & Accessories</option>
                    <option value="Smart Home">Smart Home & IoT</option>
                    <option value="Office">Office & Ergonomics</option>
                    <option value="Gaming">Gaming Peripherals</option>
                    <option value="Kitchen">Kitchen & Appliances</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-ink-700 mb-1">
                    Price in Indian Rupees (₹) *
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-sm font-bold text-ink-500">
                      ₹
                    </span>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={formPrice}
                      onChange={(e) => setFormPrice(e.target.value)}
                      placeholder="4999"
                      required
                      className="focus-ring w-full rounded-xl border border-ink-200 pl-8 pr-3.5 py-2.5 text-sm font-semibold text-ink-900"
                    />
                  </div>
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-bold text-ink-700 mb-1">
                  Product Description
                </label>
                <textarea
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  rows={2}
                  placeholder="Engineered with custom DSP acoustic drivers, active noise cancellation, and high-density battery..."
                  className="focus-ring w-full rounded-xl border border-ink-200 px-3.5 py-2 text-xs text-ink-900"
                />
              </div>

              {/* Dual Image Upload: Local File Browse OR URL */}
              <div className="rounded-xl border border-ink-200 bg-ink-50/50 p-3.5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-ink-800 flex items-center gap-1.5">
                    <ImageIcon size={14} className="text-accent-600" />
                    <span>Product Image (Local Upload or Web URL)</span>
                  </span>
                  <div className="flex rounded-lg border border-ink-200 bg-white p-0.5 text-xs font-semibold">
                    <button
                      type="button"
                      onClick={() => setFormImageMode("file")}
                      className={`px-2.5 py-1 rounded-md transition-colors ${
                        formImageMode === "file" ? "bg-accent-600 text-white" : "text-ink-600 hover:bg-ink-50"
                      }`}
                    >
                      <Upload size={12} className="inline mr-1" />
                      Browse Device
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormImageMode("url")}
                      className={`px-2.5 py-1 rounded-md transition-colors ${
                        formImageMode === "url" ? "bg-accent-600 text-white" : "text-ink-600 hover:bg-ink-50"
                      }`}
                    >
                      <Link2 size={12} className="inline mr-1" />
                      Image URL
                    </button>
                  </div>
                </div>

                {formImageMode === "file" ? (
                  <div
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={handleDropFile}
                    onClick={() => fileInputRef.current?.click()}
                    className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-accent-300 bg-white p-5 text-center cursor-pointer hover:bg-accent-50/30 transition-colors"
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent-50 text-accent-600 mb-2">
                      <Upload size={20} />
                    </div>
                    <p className="text-xs font-bold text-ink-900">
                      Click to browse from local computer or drag & drop here
                    </p>
                    <p className="text-[10px] text-ink-500 mt-0.5">
                      Supports PNG, JPG, WebP, GIF (Max 5MB)
                    </p>
                  </div>
                ) : (
                  <div>
                    <input
                      type="url"
                      value={formImageUrl}
                      onChange={(e) => {
                        setFormImageUrl(e.target.value);
                        setPreviewImage(e.target.value);
                      }}
                      placeholder="https://images.unsplash.com/photo-..."
                      className="focus-ring w-full rounded-xl border border-ink-200 bg-white px-3.5 py-2 text-xs text-ink-900"
                    />
                  </div>
                )}

                {/* Live Preview of Selected Image */}
                {previewImage && (
                  <div className="flex items-center gap-3 rounded-lg border border-accent-200 bg-white p-2.5">
                    <ProductThumb image={previewImage} className="h-12 w-12 rounded-lg object-cover" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-ink-900 truncate">Image Loaded Successfully</p>
                      <p className="text-[10px] text-ink-500 truncate">
                        {previewImage.startsWith("data:") ? "Local Device File (Base64)" : previewImage}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setPreviewImage("");
                        setFormImageUrl("");
                      }}
                      className="rounded-md p-1 text-ink-400 hover:bg-ink-100 hover:text-critical-600"
                      title="Clear image"
                    >
                      <X size={14} />
                    </button>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-ink-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="rounded-xl border border-ink-200 px-4 py-2 text-xs font-semibold text-ink-700 hover:bg-ink-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="focus-ring rounded-xl bg-accent-600 px-5 py-2 text-xs font-bold text-white shadow-sm hover:bg-accent-700 disabled:opacity-50"
                >
                  {isSubmitting ? "Saving..." : editingProduct ? "Update Product" : "Save Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Products Table */}
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr className="border-b border-ink-100 bg-ink-50/60 text-xs uppercase tracking-wide text-ink-400">
              <th className="px-5 py-3 font-semibold">Product</th>
              <th className="px-5 py-3 font-semibold">Category</th>
              <th className="px-5 py-3 font-semibold">Price (INR)</th>
              <th className="px-5 py-3 font-semibold">Rating</th>
              <th className="px-5 py-3 font-semibold">Status</th>
              <th className="px-5 py-3 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id} className="border-b border-ink-50 last:border-0 hover:bg-ink-50/60">
                <td className="px-5 py-3">
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(p.id)}
                      onChange={(event) => setSelectedIds((prev) => event.target.checked ? [...prev, p.id] : prev.filter((id) => id !== p.id))}
                      aria-label={`Select ${p.name}`}
                    />
                    <ProductThumb image={p.image} className="h-10 w-10 rounded-lg shrink-0" />
                    <div>
                      <p className="font-semibold text-ink-900">{p.name}</p>
                      <p className="text-xs text-ink-500">{p.reviewCount} reviews</p>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-3 text-ink-700">{p.category}</td>
                <td className="px-5 py-3 font-bold text-ink-900">₹{p.price.toLocaleString("en-IN")}</td>
                <td className="px-5 py-3">
                  <span className="flex items-center gap-1 text-ink-700 font-semibold">
                    <Star size={14} className="fill-warning-600 text-warning-600" />
                    {p.rating.toFixed(1)}
                  </span>
                </td>
                <td className="px-5 py-3">
                  <Badge tone={p.status === "PUBLISHED" ? "success" : "neutral"}>
                    {p.status === "PUBLISHED" ? "Published" : "Unpublished"}
                  </Badge>
                </td>
                <td className="px-5 py-3">
                  <div className="flex items-center justify-end gap-1">
                    <button
                      onClick={() => handleOpenEdit(p)}
                      className="focus-ring rounded-lg p-2 text-ink-500 hover:bg-ink-100 hover:text-ink-900"
                      aria-label="Edit product"
                      title="Edit product"
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      onClick={() => toggleStatus(p)}
                      className="focus-ring rounded-lg p-2 text-ink-500 hover:bg-ink-100 hover:text-ink-900"
                      aria-label="Toggle publish status"
                      title="Toggle publish status"
                    >
                      {p.status === "PUBLISHED" ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Layout>
  );
}
