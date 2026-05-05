import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createBlockchainTransaction,
  type CreateBlockchainTransactionInput,
  fetchIndicesMinierGeoJSON,
  fetchPermis1GeoJSON,
  fetchPermis2GeoJSON,
  getDepositsData,
  getInfrastructureData,
  getOperatorsData,
  getTransactionsData,
} from "@/lib/api/mining";

export const useDepositsData = () =>
  useQuery({
    queryKey: ["backend", "deposits"],
    queryFn: getDepositsData,
    staleTime: 60_000,
  });

export const useTransactionsData = () =>
  useQuery({
    queryKey: ["backend", "transactions"],
    queryFn: getTransactionsData,
    staleTime: 60_000,
    retry: 1,
  });

export const useInfrastructureData = () =>
  useQuery({
    queryKey: ["backend", "infrastructure"],
    queryFn: getInfrastructureData,
    staleTime: 60_000,
  });

export const useOperatorsData = () =>
  useQuery({
    queryKey: ["backend", "operators"],
    queryFn: getOperatorsData,
    staleTime: 60_000,
  });

export const usePermis1Data = () =>
  useQuery({
    queryKey: ["backend", "permis1"],
    queryFn: fetchPermis1GeoJSON,
    staleTime: 5 * 60_000,
  });

export const usePermis2Data = () =>
  useQuery({
    queryKey: ["backend", "permis2"],
    queryFn: fetchPermis2GeoJSON,
    staleTime: 5 * 60_000,
  });

export const useIndicesMinierData = () =>
  useQuery({
    queryKey: ["backend", "indicesMinier"],
    queryFn: fetchIndicesMinierGeoJSON,
    staleTime: 5 * 60_000,
  });

export const useCreateBlockchainTransaction = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateBlockchainTransactionInput) =>
      createBlockchainTransaction(payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["backend", "transactions"],
      });
    },
  });
};
