document.addEventListener("DOMContentLoaded", () => {
  const root = document.getElementById("faqRoot");
  if (!root) return;

  new CMS.DataTable({
    container: root,
    resource: "/faqs",
    title: "FAQs",
    singularName: "FAQ",
    hasStatus: true,
    softDelete: true,
    reorderable: true,
    sortableFields: ["order", "question", "createdAt"],
    defaultSort: { sortBy: "order", sortOrder: "asc" },
    columns: [
      { key: "question", label: "Question" },
      {
        key: "status",
        label: "Status",
        render: (item) => `<span class="cms-badge cms-badge-${item.status.toLowerCase()}">${item.status}</span>`,
      },
    ],
    formFields: [
      { name: "question", label: "Question", type: "text", required: true },
      { name: "answer", label: "Answer", type: "textarea", required: true },
      {
        name: "status",
        label: "Status",
        type: "select",
        options: [
          { value: "PUBLISHED", label: "Published" },
          { value: "DRAFT", label: "Draft" },
        ],
      },
    ],
    defaultValues: () => ({ status: "PUBLISHED" }),
  }).init();
});
