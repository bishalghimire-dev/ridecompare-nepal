import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Route, Clock, Car, Bike, ShieldCheck } from 'lucide-react';
import Button from '../components/common/Button';
import Card from '../components/common/Card';
import { RIDE_TYPES, RIDE_TYPE_LABELS, APP_NAME, APP_TAGLINE } from '../utils/constants';

const Landing = () => {
  const navigate = useNavigate();
  const [rideType, setRideType] = useState(RIDE_TYPES.BIKE);

  const handleSearch = () => {
    navigate('/compare', { state: { rideType } });
  };

  const features = [
    {
      icon: Route,
      title: 'Compare fares',
      description: 'See Pathao, Yango, Uber, and inDrive prices side by side.',
    },
    {
      icon: Clock,
      title: 'Pickup estimates',
      description: 'Know exactly how long until your ride arrives.',
    },
    {
      icon: ShieldCheck,
      title: 'Transparent',
      description: 'Simulated fares are clearly marked — no hidden surprises.',
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-brand-50 to-white">
        <div className="absolute inset-0 -z-10 opacity-30">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-6xl h-[600px] bg-brand-100 rounded-full blur-[120px] pointer-events-none" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-32">
          <div className="text-center max-w-3xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/90 border border-brand-100 text-brand-700 text-xs font-semibold mb-6 shadow-sm"
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-500" />
              </span>
              Live beta — Kathmandu Valley
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.1 }}
              className="text-5xl md:text-7xl font-bold text-gray-900 tracking-tight leading-tight mb-6"
            >
              Compare rides.{' '}
              <span className="text-brand-600">Save money.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="text-lg md:text-xl text-gray-600 mb-10 max-w-2xl mx-auto leading-relaxed"
            >
              {APP_TAGLINE}. Enter your pickup and destination to compare
              transportation fares across multiple providers in one interface.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4"
            >
              <Button
                size="lg"
                className="w-full sm:w-auto"
                onClick={handleSearch}
              >
                Start comparing <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
              <Button variant="outline" size="lg" className="w-full sm:w-auto">
                How it works
              </Button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 bg-white border-t border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">How RideCompare works</h2>
            <p className="text-gray-600 max-w-xl mx-auto">
              Find the best ride in three simple steps. No switching between apps.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, idx) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="p-8 rounded-2xl border border-gray-100 bg-gray-50 hover:border-brand-200 hover:shadow-premium transition-all"
              >
                <div className="w-12 h-12 rounded-xl bg-brand-100 flex items-center justify-center mb-6 text-brand-600">
                  <feature.icon className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">{feature.title}</h3>
                <p className="text-gray-600 leading-relaxed">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Quick search preview */}
      <section className="py-20 bg-gray-50 border-t border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl">
            <Card className="p-8 md:p-12 shadow-premium">
              <h2 className="text-2xl font-bold text-gray-900 text-center mb-2">
                Ready to compare?
              </h2>
              <p className="text-gray-600 text-center mb-8">
                Start your search and see live fare comparisons instantly.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 items-center justify-center">
                <div className="relative flex-1 max-w-md">
                  <Route className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Pickup location (e.g. Thamel)"
                    className="input-field pl-10"
                  />
                </div>
                <div className="relative flex-1 max-w-md">
                  <Route className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 text-brand-500" />
                  <input
                    type="text"
                    placeholder="Destination (e.g. Boudhanath)"
                    className="input-field pl-10"
                  />
                </div>
                <Button size="lg" onClick={handleSearch} className="whitespace-nowrap">
                  Compare fares <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </div>

              <div className="mt-8 flex items-center justify-center gap-4">
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <Car className="w-4 h-4" />
                  <span>Bike & Car options</span>
                </div>
                <div className="w-px h-4 bg-gray-300" />
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Simulated fares clearly marked</span>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Landing;