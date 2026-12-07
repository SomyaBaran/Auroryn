import { request } from "./request";

export default function SignUpUser(email: string, password: string, username: string) {
    return request<{ token: string }>("/auth/signup", { method: "POST", body: { email, password, username } });
}
