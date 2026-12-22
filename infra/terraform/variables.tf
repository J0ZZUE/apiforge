variable "environment" {
  type        = string
  description = "Deployment environment (staging or production)"
  default     = "staging"
}

variable "region" {
  type        = string
  description = "Primary cloud region"
  default     = "us-east-1"
}

variable "gateway_min_replicas" {
  type        = number
  description = "Minimum gateway replica count"
  default     = 2
}

variable "gateway_max_replicas" {
  type        = number
  description = "Maximum gateway replica count"
  default     = 10
}
