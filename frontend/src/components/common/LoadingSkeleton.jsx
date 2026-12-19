function LoadingSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading MarketPulse"
      className="min-h-screen bg-[#090E17] p-5 md:p-8"
    >

      <div className="animate-pulse space-y-6">

        {/* Header */}

        <div className="flex justify-between items-center">

          <div className="h-9 w-48 bg-[#1C293B] rounded-lg" />

          <div className="h-10 w-32 bg-[#1C293B] rounded-lg" />

        </div>

        {/* Market Cards */}

        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">

          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="bg-[#111A27] border border-[#233044] rounded-xl p-5"
            >

              <div className="h-4 w-20 bg-[#1C293B] rounded" />

              <div className="h-7 w-full bg-[#1C293B] rounded mt-5" />

              <div className="h-4 w-16 bg-[#1C293B] rounded mt-4" />

              <div className="h-12 bg-[#1C293B] rounded mt-5" />

            </div>
          ))}

        </div>

        {/* Chart and Portfolio */}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

          <div className="lg:col-span-2 bg-[#111A27] rounded-xl p-5">

            <div className="h-7 w-40 bg-[#1C293B] rounded" />

            <div className="h-5 w-24 bg-[#1C293B] rounded mt-4" />

            <div className="h-80 bg-[#1C293B] rounded-lg mt-6" />

          </div>

          <div className="space-y-5">

            <div className="h-48 bg-[#111A27] rounded-xl" />

            <div className="h-60 bg-[#111A27] rounded-xl" />

          </div>

        </div>

        {/* Financial Table */}

        <div className="bg-[#111A27] rounded-xl p-5 space-y-4">

          {Array.from({ length: 5 }).map((_, index) => (
            <div
              key={index}
              className="h-10 bg-[#1C293B] rounded-lg"
            />
          ))}

        </div>

      </div>

    </div>
  );
}

export default LoadingSkeleton;