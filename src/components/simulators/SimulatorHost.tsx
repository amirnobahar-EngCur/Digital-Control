import React from 'react';
import { SimulatorId } from '../../types/course';
import {
  PulseTransferSim,
  RealizationZOHSim,
  SamplingZTransformSim,
  SignalsSystemsSim,
} from './SimulatorsGroupA';
import {
  FrequencyMarginsSim,
  RootLocusSim,
  SteadyStateDisturbanceSim,
  StoZAndJurySim,
} from './SimulatorsGroupB';
import {
  CTDiscretizationSim,
  DTStateSpaceSim,
  ObserverFeedbackSim,
  PolePlacementSim,
} from './SimulatorsGroupC';

export const SimulatorHost: React.FC<{ simulatorId: SimulatorId }> = ({ simulatorId }) => {
  switch (simulatorId) {
    case 'signals-systems':
      return <SignalsSystemsSim />;
    case 'sampling-ztransform':
      return <SamplingZTransformSim />;
    case 'realization-zoh':
      return <RealizationZOHSim />;
    case 'pulse-transfer':
      return <PulseTransferSim />;
    case 's-to-z-jury':
      return <StoZAndJurySim />;
    case 'steady-state-disturbance':
      return <SteadyStateDisturbanceSim />;
    case 'root-locus':
      return <RootLocusSim />;
    case 'frequency-margins':
      return <FrequencyMarginsSim />;
    case 'dt-state-space':
      return <DTStateSpaceSim />;
    case 'ct-discretization-stability':
      return <CTDiscretizationSim />;
    case 'controllability-pole-placement':
      return <PolePlacementSim />;
    case 'observer-state-feedback':
      return <ObserverFeedbackSim />;
  }
};
