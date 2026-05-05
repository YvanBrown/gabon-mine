import { Operator, OperatorStatus } from '@/types';

export const OPERATOR_STATUS_FILTERS = [
  'all',
  OperatorStatus.ACTIVE,
  OperatorStatus.INACTIVE,
  OperatorStatus.SUSPENDED,
] as const;

export type OperatorStatusFilter = typeof OPERATOR_STATUS_FILTERS[number];

export const operatorStatusLabels: Record<OperatorStatus, string> = {
  [OperatorStatus.ACTIVE]: 'Actif',
  [OperatorStatus.INACTIVE]: 'Inactif',
  [OperatorStatus.SUSPENDED]: 'Suspendu',
};

export const operatorStatusBadgeClasses: Record<OperatorStatus, string> = {
  [OperatorStatus.ACTIVE]: 'bg-green-100 text-green-800',
  [OperatorStatus.INACTIVE]: 'bg-gray-100 text-gray-800',
  [OperatorStatus.SUSPENDED]: 'bg-red-100 text-red-800',
};

export interface OperatorStats {
  totalOperators: number;
  totalEmployees: number;
  totalPermits: number;
  totalCommodities: number;
  coveredRegions: number;
}

const normalizeValue = (value: string) =>
  value
    .toLocaleLowerCase('fr-FR')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

export function matchesOperatorSearch(operator: Operator, searchTerm: string) {
  if (!searchTerm.trim()) {
    return true;
  }

  const normalizedSearchTerm = normalizeValue(searchTerm);

  return [operator.name, operator.headquarters, operator.type, operator.description].some((value) =>
    normalizeValue(value).includes(normalizedSearchTerm)
  );
}

export function filterOperators(
  operators: Operator[],
  searchTerm: string,
  selectedStatus: OperatorStatusFilter = 'all'
) {
  return operators.filter((operator) => {
    const matchesSearch = matchesOperatorSearch(operator, searchTerm);
    const matchesStatus = selectedStatus === 'all' || operator.status === selectedStatus;

    return matchesSearch && matchesStatus;
  });
}

export function getOperatorStats(operators: Operator[]): OperatorStats {
  const coveredRegions = new Set<string>();

  let totalEmployees = 0;
  let totalPermits = 0;
  let totalCommodities = 0;

  operators.forEach((operator) => {
    totalEmployees += operator.employees;
    totalPermits += operator.permits.length;
    totalCommodities += operator.commodities.length;
    operator.permits.forEach((permit) => coveredRegions.add(permit.region));
  });

  return {
    totalOperators: operators.length,
    totalEmployees,
    totalPermits,
    totalCommodities,
    coveredRegions: coveredRegions.size,
  };
}
