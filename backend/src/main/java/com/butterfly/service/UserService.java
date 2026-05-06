package com.butterfly.service;

import com.butterfly.dto.LoginRequest;
import com.butterfly.dto.SignupRequest;
import com.butterfly.model.User;
import com.butterfly.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    private final PasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    public User getUserById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + id));
    }

    public User getUserByUsername(String username) {
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found with username: " + username));
    }

    public List<User> getAllUsers(Long adminUserId) {
        requireAdmin(adminUserId);
        return userRepository.findAll();
    }

    public User signup(SignupRequest request) {
        if (userRepository.findByUsername(request.getUsername()).isPresent()) {
            throw new RuntimeException("Username already exists");
        }

        User user = new User();
        user.setUsername(request.getUsername());
        user.setEmail(request.getEmail());
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        user.setFirstName(request.getFirstName());
        user.setLastName(request.getLastName());

        return userRepository.save(user);
    }

    public User login(LoginRequest request) {
        User user = userRepository.findByUsername(request.getUsername())
                .orElseThrow(() -> new RuntimeException("Invalid username or password"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            throw new RuntimeException("Invalid username or password");
        }

        return user;
    }

    public User setAdminStatus(Long adminUserId, Long targetUserId, boolean isAdmin) {
        requireAdmin(adminUserId);
 
        if (adminUserId.equals(targetUserId)) {
            throw new RuntimeException("Cannot change your own admin status");
        }
 
        User target = getUserById(targetUserId);
        target.setAdmin(isAdmin);
        return userRepository.save(target);
    }

    public void deleteUser(Long adminUserId, Long targetUserId) {
        requireAdmin(adminUserId);
 
        if (adminUserId.equals(targetUserId)) {
            throw new RuntimeException("Cannot delete your own account from the admin panel");
        }
 
        User target = getUserById(targetUserId);
        userRepository.delete(target);
    }

    private void requireAdmin(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));
        if (!user.isAdmin()) {
            throw new RuntimeException("Access denied: admin privileges required");
        }
    }
}