import { ShieldCheck, Route, Clock, Link as LinkIcon } from 'lucide-react';
import { APP_NAME, APP_TAGLINE } from '../../utils/constants';

const Footer = () => (
  <footer className="bg-gray-900 text-gray-300 border-t border-gray-800">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8 mb-12">
        <div className="col-span-2 md:col-span-3">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-7 h-7 bg-brand-600 rounded-xl flex items-center justify-center shadow-lg shadow-brand-600/30">
              <ShieldCheck className="w-4 h-4 text-white" />
            </div>
            <div className="font-bold text-white text-lg tracking-tight">{APP_NAME}</div>
          </div>
          <p className="text-sm text-gray-400 max-w-xs">
            Nepal's first ride-hailing fare comparison platform. Compare Pathao,
            Yango, Uber, and inDrive fares in one place — transparently and fairly.
          </p>
          <p className="mt-4 text-xs text-gray-500">
            ⚠️ All fares shown are simulated estimates. Live provider quotes will
            be clearly distinguished from simulated estimates.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white mb-4 uppercase tracking-wider">Platform</h3>
          <ul className="space-y-2 text-sm text-gray-400">
            <li>
              <Route className="w-4 h-4 mr-2 text-brand-500" /> How it works
            </li>
            <li>
              <ShieldCheck className="w-4 h-4 mr-2 text-brand-500" /> Safety
            </li>
            <li>
              <Clock className="w-4 h-4 mr-2 text-brand-500" /> Estimated pickup
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white mb-4 uppercase tracking-wider">Providers</h3>
          <ul className="space-y-2 text-sm text-gray-400">
            <li>Pathao</li>
            <li>Yango</li>
            <li>Uber</li>
            <li>inDrive</li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white mb-4 uppercase tracking-wider">Legal</h3>
          <ul className="space-y-2 text-sm text-gray-400">
            <li>Privacy Policy</li>
            <li>Terms of Service</li>
            <li>Cookie Policy</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-gray-500">
        <p>
          {APP_NAME} &copy; {new Date().getFullYear()}. All rights reserved.
        </p>
        <div className="flex items-center gap-4">
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-white transition-colors"
            aria-label="GitHub"
          >
            <LinkIcon className="w-4 h-4" />
          </a>
        </div>
      </div>
    </div>
  </footer>
);

export default Footer;