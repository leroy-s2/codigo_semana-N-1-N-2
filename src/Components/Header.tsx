import React, { useState } from 'react';
import { ExclamationTriangleIcon, ScissorsIcon, ChartBarIcon, Square3Stack3DIcon } from '@heroicons/react/24/outline';
import logoGeoNumericos from '../assets/logo.png';

// Usa un tipo común para el id del servicio
export type ServiceId = 'errors' | 'floating-point' | 'bisection' | 'future';

interface Service {
  id: ServiceId;
  name: string;
  icon: React.ComponentType<{ className?: string }>;
}

const services: Service[] = [
  { id: 'errors',         name: 'Errores',                      icon: ExclamationTriangleIcon },
  { id: 'floating-point', name: 'Sistema de Punto Flotante',    icon: ScissorsIcon },
  { id: 'bisection',      name: 'Método de la bisección',       icon: ChartBarIcon },
  { id: 'future',         name: 'Próximamente',                 icon: Square3Stack3DIcon },
];

interface HeaderProps {
  selectedService: ServiceId;
  onServiceChange: (serviceId: ServiceId) => void;
}

const Header: React.FC<HeaderProps> = ({ selectedService, onServiceChange }) => {
  const [hoveredService, setHoveredService] = useState<ServiceId | null>(null);

  return (
    <header className="bg-stone-200 border-b border-stone-300 px-6 py-4">
      <div className="flex items-center justify-between">
        {/* Servicios en la izquierda */}
        <div className="flex items-center space-x-4">
          {services.map((service) => {
            const IconComponent = service.icon;
            const isSelected = selectedService === service.id;

            return (
              <div key={service.id} className="relative">
                <button
                  className={`p-3 rounded-lg border transition-all duration-200 ${
                    isSelected
                      ? 'bg-teal-100 border-teal-400 shadow-md text-teal-700'
                      : 'bg-white border-stone-300 shadow-sm hover:shadow-md hover:bg-stone-50 text-stone-700'
                  }`}
                  onMouseEnter={() => setHoveredService(service.id)}
                  onMouseLeave={() => setHoveredService(null)}
                  onClick={() => onServiceChange(service.id)}
                >
                  <IconComponent className="w-6 h-6" />
                </button>

                {hoveredService === service.id && (
                  <div className="absolute top-full mt-2 left-1/2 transform -translate-x-1/2 z-10">
                    <div className="bg-gray-800 text-white text-sm px-3 py-1 rounded-md whitespace-nowrap">
                      {service.name}
                      <div className="absolute -top-1 left-1/2 transform -translate-x-1/2 w-2 h-2 bg-gray-800 rotate-45"></div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Logo en la derecha */}
        <div className="flex items-center">
          <img
            src={logoGeoNumericos}
            alt="GeoNumericos"
            className="h-12 w-auto"
          />
        </div>
      </div>
    </header>
  );
};

export default Header;
