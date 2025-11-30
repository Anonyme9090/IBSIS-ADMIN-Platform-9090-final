import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { 
  AlertTriangle, 
  User, 
  Zap, 
  Shield, 
  MapPin,
  Activity,
  Power,
  Thermometer,
  Wind
} from 'lucide-react';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "./ui/tooltip";

interface DigitalTwinMapProps {
  onWorkerClick?: (workerId: number) => void;
  onZoneClick?: (zone: string) => void;
}

// Mock facility data
const workers = [
  { id: 1, name: 'John Martinez', x: 25, y: 35, status: 'alert', zone: 'Assembly A' },
  { id: 2, name: 'Sarah Chen', x: 70, y: 25, status: 'normal', zone: 'IT Ops' },
  { id: 3, name: 'Mike Johnson', x: 45, y: 65, status: 'warning', zone: 'Production' },
  { id: 4, name: 'Emma Wilson', x: 15, y: 75, status: 'alert', zone: 'Warehouse' },
  { id: 5, name: 'David Lee', x: 85, y: 50, status: 'normal', zone: 'Security' },
  { id: 6, name: 'Lisa Wang', x: 55, y: 40, status: 'normal', zone: 'Assembly B' },
  { id: 7, name: 'Tom Brown', x: 35, y: 55, status: 'warning', zone: 'Production' },
  { id: 8, name: 'Ana Garcia', x: 65, y: 70, status: 'normal', zone: 'Quality Control' },
];

const zones = [
  { 
    id: 'assembly-a', 
    name: 'Assembly Line A', 
    x: 10, 
    y: 20, 
    width: 35, 
    height: 30,
    status: 'warning',
    alerts: 2,
    workers: 3
  },
  { 
    id: 'assembly-b', 
    name: 'Assembly Line B', 
    x: 50, 
    y: 20, 
    width: 35, 
    height: 30,
    status: 'normal',
    alerts: 0,
    workers: 4
  },
  { 
    id: 'production', 
    name: 'Production Floor', 
    x: 30, 
    y: 55, 
    width: 30, 
    height: 30,
    status: 'critical',
    alerts: 3,
    workers: 5
  },
  { 
    id: 'warehouse', 
    name: 'Warehouse', 
    x: 10, 
    y: 60, 
    width: 15, 
    height: 30,
    status: 'warning',
    alerts: 1,
    workers: 2
  },
  { 
    id: 'quality', 
    name: 'Quality Control', 
    x: 65, 
    y: 55, 
    width: 25, 
    height: 30,
    status: 'normal',
    alerts: 0,
    workers: 3
  },
  { 
    id: 'it-ops', 
    name: 'IT Operations', 
    x: 65, 
    y: 10, 
    width: 25, 
    height: 35,
    status: 'critical',
    alerts: 2,
    workers: 2
  },
];

const equipment = [
  { id: 1, name: 'Conveyor A1', x: 20, y: 28, type: 'conveyor', status: 'active', power: 85 },
  { id: 2, name: 'Robot Arm 01', x: 32, y: 35, type: 'robot', status: 'warning', power: 92 },
  { id: 3, name: 'Press Machine', x: 48, y: 68, type: 'press', status: 'active', power: 78 },
  { id: 4, name: 'CNC Router', x: 72, y: 65, type: 'cnc', status: 'idle', power: 15 },
  { id: 5, name: 'Server Rack 01', x: 75, y: 22, type: 'server', status: 'critical', power: 95 },
  { id: 6, name: 'HVAC Unit', x: 90, y: 15, type: 'hvac', status: 'active', power: 65 },
];

const sensors = [
  { id: 1, x: 18, y: 22, type: 'temperature', value: '24°C', status: 'normal' },
  { id: 2, x: 58, y: 28, type: 'air-quality', value: 'Good', status: 'normal' },
  { id: 3, x: 42, y: 62, type: 'temperature', value: '32°C', status: 'warning' },
  { id: 4, x: 78, y: 60, type: 'air-quality', value: 'Excellent', status: 'normal' },
  { id: 5, x: 80, y: 25, type: 'temperature', value: '28°C', status: 'warning' },
];

export default function DigitalTwinMap({ onWorkerClick, onZoneClick }: DigitalTwinMapProps) {
  const [selectedWorker, setSelectedWorker] = useState<number | null>(null);
  const [hoveredZone, setHoveredZone] = useState<string | null>(null);
  const [showWorkers, setShowWorkers] = useState(true);
  const [showEquipment, setShowEquipment] = useState(true);
  const [showSensors, setShowSensors] = useState(true);

  const getZoneColor = (status: string) => {
    switch (status) {
      case 'critical': return 'fill-red-500/20 stroke-red-500';
      case 'warning': return 'fill-amber-500/20 stroke-amber-500';
      case 'normal': return 'fill-green-500/20 stroke-green-500';
      default: return 'fill-slate-500/20 stroke-slate-500';
    }
  };

  const getWorkerColor = (status: string) => {
    switch (status) {
      case 'alert': return 'fill-red-500';
      case 'warning': return 'fill-amber-500';
      case 'normal': return 'fill-blue-500';
      default: return 'fill-slate-500';
    }
  };

  const getEquipmentColor = (status: string) => {
    switch (status) {
      case 'critical': return 'fill-red-400';
      case 'warning': return 'fill-amber-400';
      case 'active': return 'fill-green-400';
      case 'idle': return 'fill-slate-400';
      default: return 'fill-slate-500';
    }
  };

  const handleWorkerClick = (workerId: number) => {
    setSelectedWorker(workerId);
    onWorkerClick?.(workerId);
  };

  return (
    <Card className="bg-slate-900 border-slate-800">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-slate-100 flex items-center gap-2">
            <MapPin className="w-5 h-5 text-blue-400" />
            Digital Twin - Facility Overview
          </CardTitle>
          <div className="flex items-center gap-2">
            <Badge 
              variant="outline" 
              className={`cursor-pointer ${showWorkers ? 'bg-blue-500/20 text-blue-400 border-blue-500/50' : 'bg-slate-800 text-slate-400 border-slate-700'}`}
              onClick={() => setShowWorkers(!showWorkers)}
            >
              <User className="w-3 h-3 mr-1" />
              Workers
            </Badge>
            <Badge 
              variant="outline" 
              className={`cursor-pointer ${showEquipment ? 'bg-green-500/20 text-green-400 border-green-500/50' : 'bg-slate-800 text-slate-400 border-slate-700'}`}
              onClick={() => setShowEquipment(!showEquipment)}
            >
              <Zap className="w-3 h-3 mr-1" />
              Equipment
            </Badge>
            <Badge 
              variant="outline" 
              className={`cursor-pointer ${showSensors ? 'bg-amber-500/20 text-amber-400 border-amber-500/50' : 'bg-slate-800 text-slate-400 border-slate-700'}`}
              onClick={() => setShowSensors(!showSensors)}
            >
              <Activity className="w-3 h-3 mr-1" />
              Sensors
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <TooltipProvider>
          <div className="relative bg-slate-950 rounded-lg border border-slate-800 overflow-hidden">
            {/* SVG Facility Map */}
            <svg 
              viewBox="0 0 100 100" 
              className="w-full h-auto aspect-[16/10]"
              style={{ minHeight: '500px' }}
            >
              {/* Grid Background */}
              <defs>
                <pattern id="grid" width="5" height="5" patternUnits="userSpaceOnUse">
                  <path d="M 5 0 L 0 0 0 5" fill="none" stroke="rgba(148, 163, 184, 0.1)" strokeWidth="0.1"/>
                </pattern>
              </defs>
              <rect width="100" height="100" fill="url(#grid)" />

              {/* Zones */}
              {zones.map((zone) => (
                <g key={zone.id}>
                  <rect
                    x={zone.x}
                    y={zone.y}
                    width={zone.width}
                    height={zone.height}
                    className={`${getZoneColor(zone.status)} transition-all cursor-pointer`}
                    strokeWidth="0.3"
                    rx="1"
                    onMouseEnter={() => setHoveredZone(zone.id)}
                    onMouseLeave={() => setHoveredZone(null)}
                    onClick={() => onZoneClick?.(zone.id)}
                    style={{
                      opacity: hoveredZone === zone.id ? 1 : 0.7,
                      strokeWidth: hoveredZone === zone.id ? '0.5' : '0.3'
                    }}
                  />
                  <text
                    x={zone.x + zone.width / 2}
                    y={zone.y + 3}
                    textAnchor="middle"
                    className="fill-slate-300 text-[2px] font-medium"
                    style={{ pointerEvents: 'none' }}
                  >
                    {zone.name}
                  </text>
                  {zone.alerts > 0 && (
                    <g>
                      <circle
                        cx={zone.x + zone.width - 2}
                        cy={zone.y + 2}
                        r="1.5"
                        className="fill-red-500 animate-pulse"
                      />
                      <text
                        x={zone.x + zone.width - 2}
                        y={zone.y + 2.7}
                        textAnchor="middle"
                        className="fill-white text-[1.5px]"
                        style={{ pointerEvents: 'none' }}
                      >
                        {zone.alerts}
                      </text>
                    </g>
                  )}
                </g>
              ))}

              {/* Equipment */}
              {showEquipment && equipment.map((eq) => (
                <Tooltip key={eq.id}>
                  <TooltipTrigger asChild>
                    <g className="cursor-pointer">
                      <rect
                        x={eq.x - 1.5}
                        y={eq.y - 1.5}
                        width="3"
                        height="3"
                        className={`${getEquipmentColor(eq.status)} stroke-slate-900`}
                        strokeWidth="0.2"
                        rx="0.3"
                      />
                      {eq.status === 'active' && (
                        <circle
                          cx={eq.x + 1.2}
                          cy={eq.y - 1.2}
                          r="0.4"
                          className="fill-green-400 animate-pulse"
                        />
                      )}
                      {eq.status === 'critical' && (
                        <circle
                          cx={eq.x + 1.2}
                          cy={eq.y - 1.2}
                          r="0.4"
                          className="fill-red-400 animate-pulse"
                        />
                      )}
                    </g>
                  </TooltipTrigger>
                  <TooltipContent className="bg-slate-800 border-slate-700">
                    <div className="text-xs">
                      <p className="text-slate-100">{eq.name}</p>
                      <p className="text-slate-400">Status: {eq.status}</p>
                      <p className="text-slate-400">Power: {eq.power}%</p>
                    </div>
                  </TooltipContent>
                </Tooltip>
              ))}

              {/* Sensors */}
              {showSensors && sensors.map((sensor) => (
                <Tooltip key={sensor.id}>
                  <TooltipTrigger asChild>
                    <g className="cursor-pointer">
                      <circle
                        cx={sensor.x}
                        cy={sensor.y}
                        r="0.8"
                        className={`${sensor.status === 'warning' ? 'fill-amber-400' : 'fill-blue-400'} stroke-slate-900`}
                        strokeWidth="0.15"
                      />
                      <circle
                        cx={sensor.x}
                        cy={sensor.y}
                        r="1.5"
                        className={`${sensor.status === 'warning' ? 'stroke-amber-400' : 'stroke-blue-400'} fill-none`}
                        strokeWidth="0.1"
                        opacity="0.3"
                      />
                    </g>
                  </TooltipTrigger>
                  <TooltipContent className="bg-slate-800 border-slate-700">
                    <div className="text-xs">
                      <p className="text-slate-100 capitalize">{sensor.type.replace('-', ' ')}</p>
                      <p className="text-slate-400">{sensor.value}</p>
                    </div>
                  </TooltipContent>
                </Tooltip>
              ))}

              {/* Workers */}
              {showWorkers && workers.map((worker) => (
                <Tooltip key={worker.id}>
                  <TooltipTrigger asChild>
                    <g 
                      className="cursor-pointer"
                      onClick={() => handleWorkerClick(worker.id)}
                    >
                      {/* Worker location pulse */}
                      <circle
                        cx={worker.x}
                        cy={worker.y}
                        r="2"
                        className={`${getWorkerColor(worker.status)} opacity-20 animate-ping`}
                      />
                      {/* Worker marker */}
                      <circle
                        cx={worker.x}
                        cy={worker.y}
                        r="1.2"
                        className={`${getWorkerColor(worker.status)} stroke-white`}
                        strokeWidth="0.3"
                        style={{
                          filter: selectedWorker === worker.id ? 'brightness(1.5)' : 'none',
                          transform: selectedWorker === worker.id ? 'scale(1.3)' : 'scale(1)',
                          transformOrigin: `${worker.x}px ${worker.y}px`,
                          transition: 'all 0.2s'
                        }}
                      />
                      {/* Alert icon for workers with issues */}
                      {worker.status === 'alert' && (
                        <g>
                          <circle
                            cx={worker.x + 1}
                            cy={worker.y - 1}
                            r="0.7"
                            className="fill-red-600"
                          />
                          <path
                            d={`M ${worker.x + 1} ${worker.y - 1.3} L ${worker.x + 1} ${worker.y - 0.9} M ${worker.x + 1} ${worker.y - 0.7} L ${worker.x + 1} ${worker.y - 0.6}`}
                            className="stroke-white"
                            strokeWidth="0.15"
                            strokeLinecap="round"
                          />
                        </g>
                      )}
                    </g>
                  </TooltipTrigger>
                  <TooltipContent className="bg-slate-800 border-slate-700">
                    <div className="text-xs">
                      <p className="text-slate-100">{worker.name}</p>
                      <p className="text-slate-400">{worker.zone}</p>
                      <p className={`capitalize ${
                        worker.status === 'alert' ? 'text-red-400' :
                        worker.status === 'warning' ? 'text-amber-400' :
                        'text-green-400'
                      }`}>
                        {worker.status}
                      </p>
                    </div>
                  </TooltipContent>
                </Tooltip>
              ))}
            </svg>

            {/* Legend */}
            <div className="absolute bottom-4 left-4 bg-slate-900/95 border border-slate-700 rounded-lg p-3 text-xs">
              <p className="text-slate-100 mb-2">Legend</p>
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-blue-500" />
                  <span className="text-slate-300">Worker (Normal)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-amber-500" />
                  <span className="text-slate-300">Worker (Warning)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500" />
                  <span className="text-slate-300">Worker (Alert)</span>
                </div>
                <div className="h-px bg-slate-700 my-2" />
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded bg-green-400" />
                  <span className="text-slate-300">Equipment (Active)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded bg-slate-400" />
                  <span className="text-slate-300">Equipment (Idle)</span>
                </div>
                <div className="h-px bg-slate-700 my-2" />
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-blue-400" />
                  <span className="text-slate-300">Sensor (Normal)</span>
                </div>
              </div>
            </div>

            {/* Stats overlay */}
            <div className="absolute top-4 right-4 bg-slate-900/95 border border-slate-700 rounded-lg p-3 space-y-2">
              <div className="flex items-center gap-2 text-sm">
                <User className="w-4 h-4 text-blue-400" />
                <span className="text-slate-300">{workers.length} Workers</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <AlertTriangle className="w-4 h-4 text-red-400" />
                <span className="text-slate-300">
                  {workers.filter(w => w.status === 'alert').length} Alerts
                </span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Zap className="w-4 h-4 text-green-400" />
                <span className="text-slate-300">
                  {equipment.filter(e => e.status === 'active').length}/{equipment.length} Active
                </span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Activity className="w-4 h-4 text-blue-400" />
                <span className="text-slate-300">{sensors.length} Sensors</span>
              </div>
            </div>
          </div>
        </TooltipProvider>

        {/* Zone Details */}
        {hoveredZone && (
          <div className="mt-4 p-4 bg-slate-800/50 border border-slate-700 rounded-lg">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-slate-100">
                  {zones.find(z => z.id === hoveredZone)?.name}
                </p>
                <div className="flex items-center gap-4 mt-2 text-sm text-slate-400">
                  <span className="flex items-center gap-1">
                    <User className="w-3 h-3" />
                    {zones.find(z => z.id === hoveredZone)?.workers} workers
                  </span>
                  <span className="flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3" />
                    {zones.find(z => z.id === hoveredZone)?.alerts} active alerts
                  </span>
                </div>
              </div>
              <Badge 
                variant="outline" 
                className={
                  zones.find(z => z.id === hoveredZone)?.status === 'critical' 
                    ? 'bg-red-500/10 text-red-400 border-red-500/50'
                    : zones.find(z => z.id === hoveredZone)?.status === 'warning'
                    ? 'bg-amber-500/10 text-amber-400 border-amber-500/50'
                    : 'bg-green-500/10 text-green-400 border-green-500/50'
                }
              >
                {zones.find(z => z.id === hoveredZone)?.status}
              </Badge>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
