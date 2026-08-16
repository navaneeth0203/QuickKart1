const steps = [
  { icon: "🌐", title: "Open the Website", description: "Choose from thousands of products across groceries, fruits, veggies and more." },
  { icon: "🛒", title: "Place an order", description: "Add your favourite items to the cart and check out with the best offers." },
  { icon: "⚡", title: "Get fast delivery", description: "Experience lightning-fast delivery and get all your items in minutes." },
];

export default function HowItWorks() {
  return (
    <section className="mb-10 rounded-xl bg-gray-50 px-4 py-10">
      <h2 className="mb-8 text-center text-xl font-bold text-gray-900">How it Works</h2>
      <div className="mx-auto grid max-w-3xl gap-6 sm:grid-cols-3">
        {steps.map((step) => (
          <div key={step.title} className="flex flex-col items-center rounded-lg bg-white p-5 text-center shadow-sm">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-2xl">
              {step.icon}
            </div>
            <h3 className="mb-1 text-sm font-semibold text-gray-900">{step.title}</h3>
            <p className="text-xs text-gray-500">{step.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
