export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300 py-12 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="text-white text-lg font-bold mb-4 flex items-center space-x-2">
              <span>🌹</span>
              <span>Merybery Flowers</span>
            </h3>
            <p className="text-sm">
              Your trusted source for premium flowers from around the world.
            </p>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="/" className="hover:text-pink-400 transition-colors">Home</a></li>
              <li><a href="/products" className="hover:text-pink-400 transition-colors">Products</a></li>
              <li><a href="/suppliers" className="hover:text-pink-400 transition-colors">Suppliers</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4">Support</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="#" className="hover:text-pink-400 transition-colors">Contact Us</a></li>
              <li><a href="#" className="hover:text-pink-400 transition-colors">Shipping Info</a></li>
              <li><a href="#" className="hover:text-pink-400 transition-colors">Returns</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4">Connect</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="#" className="hover:text-pink-400 transition-colors">Facebook</a></li>
              <li><a href="#" className="hover:text-pink-400 transition-colors">Instagram</a></li>
              <li><a href="#" className="hover:text-pink-400 transition-colors">Twitter</a></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm">
          <p>&copy; 2026 Merybery Flowers. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}
