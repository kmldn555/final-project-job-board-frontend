import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  CreateAssessmentRequest,
  GetAssessmentsParams,
  UpdateAssessmentRequest,
} from "../../types/developer/skillAssessmentTypes";
import {
  createAssessment,
  deleteAssessment,
  getAssessmentDetail,
  getAssessments,
  updateAssessment,
} from "../../API/developer/skillAssessmentAPI";
import { toast } from "sonner";
import { useNavigate } from "react-router";

// Mengambil semua data assessment
export const useAssessments = (params?: GetAssessmentsParams) => {
  return useQuery({
    queryKey: ["assessments", params],
    queryFn: () => getAssessments(params),
  });
};

// Membuat assessment baru
export const useCreateAssessment = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: (data: CreateAssessmentRequest) => createAssessment(data),

    onSuccess: (_, variables) => {
      const message =
        variables.status === "DRAFT"
          ? "Assessment saved as draft successfully!"
          : "Assessment published successfully!";

      toast.success(message);

      queryClient.invalidateQueries({
        queryKey: ["assessments"],
      });

      navigate("/list-assessment");
    },

    onError: (_, variables) => {
      const message =
        variables.status === "DRAFT"
          ? "Failed to save draft. Please try again."
          : "Failed to publish assessment. Please try again.";

      toast.error(message);
    },
  });
};

// Update assessment
export const useUpdateAssessment = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateAssessmentRequest }) =>
      updateAssessment(id, data),

    onSuccess: (_, variables) => {
      const message =
        variables.data.status === "DRAFT"
          ? "Assessment changes saved successfully!"
          : "Assessment updated successfully!";

      toast.success(message);

      queryClient.invalidateQueries({
        queryKey: ["assessments"],
      });

      navigate("/list-assessment");
    },

    onError: (_, variables) => {
      const message =
        variables.data.status === "DRAFT"
          ? "Failed to save changes. Please try again."
          : "Failed to update assessment. Please try again.";

      toast.error(message);
    },
  });
};

// Mengambil detail assessment berdasarkan ID
export const useAssessmentDetail = (id: string) => {
  return useQuery({
    queryKey: ["assessment-detail", id],
    queryFn: () => getAssessmentDetail(id),
    enabled: Boolean(id),
  });
};

// Delete assessment
export const useDeleteAssessment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteAssessment(id),

    onSuccess: () => {
      toast.success("Assessment deleted successfully!");

      queryClient.invalidateQueries({
        queryKey: ["assessments"],
      });
    },

    onError: () => {
      toast.error("Failed to delete assessment. Please try again.");
    },
  });
};
