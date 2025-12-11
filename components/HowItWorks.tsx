export default function HowItWorks() {
  const steps = [
    {
      number: "1",
      title: "Share Your Interest",
      description: "Choose your role and tell us what you're looking for in 60 seconds"
    },
    {
      number: "2",
      title: "We Match You",
      description: "We connect land providers with guardians and find nearby eco-plots for seekers"
    },
    {
      number: "3",
      title: "Track Progress",
      description: "Monitor your bird forest's development through our interactive map"
    }
  ];

  return (
    <section id="how-it-works" className="py-16 bg-gradient-to-b from-gray-50 to-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
            How It Works
          </h2>
          <p className="text-xl text-gray-600">
            Simple, transparent, and effective
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {steps.map((step, index) => (
            <div key={index} className="relative">
              {index < steps.length - 1 && (
                <div className="hidden md:block absolute top-12 left-[60%] w-[80%] h-0.5 bg-gradient-to-r from-[#2E7D32] to-gray-300"></div>
              )}
              <div className="bg-white p-8 rounded-xl shadow-lg relative z-10">
                <div className="w-16 h-16 bg-[#2E7D32] text-white rounded-full flex items-center justify-center text-2xl font-bold mb-4 mx-auto">
                  {step.number}
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-3 text-center">
                  {step.title}
                </h3>
                <p className="text-gray-600 text-center">
                  {step.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
