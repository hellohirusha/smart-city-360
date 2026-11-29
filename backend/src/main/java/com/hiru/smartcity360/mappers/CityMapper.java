package com.hiru.smartcity360.mappers;

import com.hiru.smartcity360.dto.ComplaintResponse;
import com.hiru.smartcity360.dto.PolicyResponse;
import com.hiru.smartcity360.entities.Complaint;
import com.hiru.smartcity360.entities.Policy;
import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.ERROR)
public interface CityMapper {
  ComplaintResponse toResponse(Complaint complaint);
  PolicyResponse toResponse(Policy policy);
}
