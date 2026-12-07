import { request } from "./request";

export default function LoginUser(email: string, password: string) {
    return request<{ token: string }>("/auth/signin", { method: "POST", body: { email, password } });
}
