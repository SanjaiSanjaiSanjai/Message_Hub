import { describe,it,expect,vi } from 'vitest';
import { signup } from '../controller/auth.controller.js';

describe("Auth User", () => {
    it("Should fetch authenticated user",async() => {
        // AAA
        // Arrange
        const userData = {
            fullname: "Test User",
            email: "testuser@example.com",
            password: "password123"
        }
        const req = {
            body: userData
        }
        const res = {
            status: vi.fn().mockReturnThis(),
            json: vi.fn().mockReturnThis(),
        }
        // Act
        await signup(req, res);
        const isRequired = false;
        const exceptedResult = {
            success: true,
            data: {
            user: {
                fullname: "Test User",
                email: "testuser@example.com",
                ...(isRequired && { password: "password123" })
            }
            }
        };

        // Assert
        expect(res.status).toHaveBeenCalledWith(201);
        expect(res.json).toHaveBeenCalledWith(exceptedResult);
    })
})