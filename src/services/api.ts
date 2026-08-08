import type { Trial, Patient, MatchResult } from '../types';
import { MOCK_TRIALS, calculateMockMatchResults } from '../mocks/mockData';

// Simulated latency to demonstrate loading skeletons and async UI handling
const SIMULATED_LATENCY_MS = 600;

/**
 * Service to fetch clinical trials database.
 */
export async function getTrials(): Promise<Trial[]> {
  // =========================================================================
  // TODO: Replace mock resolution with actual HTTP fetch to backend API:
  //
  // const response = await fetch('/api/trials', {
  //   method: 'GET',
  //   headers: { 'Content-Type': 'application/json' },
  // });
  // if (!response.ok) {
  //   throw new Error(`Failed to fetch trials: ${response.statusText}`);
  // }
  // return await response.json();
  // =========================================================================

  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(MOCK_TRIALS);
    }, SIMULATED_LATENCY_MS);
  });
}

/**
 * Service to calculate match results between a patient profile and available trials.
 * 
 * @param patient The Patient object collected from the profile form
 * @returns Array of MatchResult objects
 */
export async function matchPatient(patient: Patient): Promise<MatchResult[]> {
  // =========================================================================
  // TODO: Replace mock resolution with actual HTTP fetch to AI Engine API:
  //
  // const response = await fetch('/api/match', {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify(patient),
  // });
  // if (!response.ok) {
  //   throw new Error(`Failed to run patient trial matching: ${response.statusText}`);
  // }
  // return await response.json();
  // =========================================================================

  return new Promise((resolve) => {
    setTimeout(() => {
      const results = calculateMockMatchResults(patient, MOCK_TRIALS);
      resolve(results);
    }, SIMULATED_LATENCY_MS);
  });
}
