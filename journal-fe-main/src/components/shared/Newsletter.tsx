const Newsletter = () => {
  return (
    <section className="bg-gray-100 py-12">
    <div className="container mx-auto px-4">
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-8 md:p-12">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-2xl md:text-3xl font-bold text-white mb-4">
            Join Our Developer Newsletter
          </h2>
          <p className="text-blue-100 mb-6">
            Get the latest articles, tutorials, and updates from our team directly in your inbox.
          </p>
          <div className="flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-4 justify-center">
            <input
              type="email"
              placeholder="Enter your email"
              className="rounded-full bg-blend-multiply bg-amber-50 px-6 py-3 w-full md:w-64 focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
            <button className="bg-white text-blue-600 px-6 py-3 rounded-full font-medium hover:bg-blue-50 transition">
              Subscribe
            </button>
          </div>
        </div>
      </div>
    </div>
  </section>
  )
}

export default Newsletter