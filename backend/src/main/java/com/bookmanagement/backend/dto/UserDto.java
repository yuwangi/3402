package com.bookmanagement.backend.dto;

import com.bookmanagement.backend.entity.User;
import lombok.Data;

@Data
public class UserDto {
    private Long id;
    private String username;
    private Boolean isAdmin;
    private Integer status;
    private Integer violationCount;

    public static UserDto fromEntity(User user) {
        UserDto dto = new UserDto();
        dto.setId(user.getId());
        dto.setUsername(user.getUsername());
        dto.setIsAdmin(user.getIsAdmin());
        dto.setStatus(user.getStatus());
        dto.setViolationCount(user.getViolationCount());
        return dto;
    }
}
