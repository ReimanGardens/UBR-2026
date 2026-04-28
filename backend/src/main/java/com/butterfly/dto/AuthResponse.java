package com.butterfly.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AuthResponse {

    private Long userId;
    private String username;
    private String firstName;
    private String lastName;
    private String message;
    private boolean isAdmin;
    
    public AuthResponse(Long userId, String username, String firstName, String lastName, boolean isAdmin) {
        this.userId = userId;
        this.username = username;
        this.firstName = firstName;
        this.lastName = lastName;
        this.message = message;
        this.isAdmin = isAdmin;
    }
}