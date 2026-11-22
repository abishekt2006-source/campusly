from typing import Optional
from pydantic import BaseModel, Field

class StudentRegisterRequest(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=100, description="Full student name")
    email: str = Field(..., description="Student email address")
    usn: str = Field(..., min_length=4, max_length=30, description="Student USN number e.g. 02JST22CS045")
    username: str = Field(..., min_length=3, max_length=30, pattern=r"^[a-zA-Z0-9_]+$", description="Alphanumeric username")
    password: str = Field(..., min_length=6, max_length=128, description="Password")
    department: str = Field(..., description="Academic department, e.g. Computer Science")
    semester: int = Field(..., ge=1, le=12, description="Current semester (1-12)")
    avatar_url: Optional[str] = ""
    otp: Optional[str] = Field(None, description="6-digit email verification OTP")

class SendOtpRequest(BaseModel):
    email: str = Field(..., description="Email to send verification OTP")

class VerifyOtpRequest(BaseModel):
    email: str = Field(..., description="Email associated with OTP")
    otp: str = Field(..., min_length=4, max_length=10, description="Entered OTP code")

class StudentLoginRequest(BaseModel):
    email: str = Field(..., description="Student email or username")
    password: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: dict

class TokenData(BaseModel):
    user_id: Optional[str] = None
    role: Optional[str] = "student"

class PasswordResetRequest(BaseModel):
    email: str
