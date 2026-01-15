export const Footer = () => {
    return (
      <footer className="bg-zinc-950 border-t border-zinc-800 mt-10">
        <div className="max-w-7xl mx-auto px-6 py-10 grid grid-cols-1 md:grid-cols-4 gap-8 text-sm">
  
          <div>
            <h3 className="font-semibold mb-3">HiTalk</h3>
            <p className="text-zinc-400 text-xs leading-relaxed">
              Anonymous video chat built for safety, privacy,
              and meaningful connections.
            </p>
          </div>
  
          <div>
            <h4 className="font-medium mb-3">Product</h4>
            <ul className="space-y-2 text-zinc-400">
              <li>Safety</li>
              <li>Privacy</li>
              <li>Community</li>
            </ul>
          </div>
  
          <div>
            <h4 className="font-medium mb-3">Support</h4>
            <ul className="space-y-2 text-zinc-400">
              <li>Help Center</li>
              <li>Report Abuse</li>
              <li>Contact</li>
            </ul>
          </div>
  
          <div>
            <h4 className="font-medium mb-3">Legal</h4>
            <ul className="space-y-2 text-zinc-400">
              <li>Terms</li>
              <li>Privacy Policy</li>
              <li>Guidelines</li>
            </ul>
          </div>
        </div>
  
        <div className="border-t border-zinc-800 text-center py-4 text-xs text-zinc-500">
          © {new Date().getFullYear()} HiTalk. All rights reserved.
        </div>
      </footer>
    );
  };
  