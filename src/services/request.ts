import { BASE_URL } from "./Auth";

/**
 * Calls the API with the user's token. Resolves with the JSON body, or with
 * `{ status: 401 }` when the session has expired (callers log the user out).
 * Rejects with the API's own message for other errors.
 */
export async function authed(path: string, token: string | undefined, init: RequestInit = {}) {
    const isForm = init.body instanceof FormData
    let res: Response
    try {
        res = await fetch(`${BASE_URL}${path}`, {
            ...init,
            headers: {
                ...(isForm ? {} : { "Content-Type": "application/json" }),
                "Authorization": `Bearer ${token}`,
                ...init.headers,
            },
            credentials: 'include',
        })
    } catch {
        throw new Error("We couldn’t reach Gbese. Check your connection and try again.")
    }

    if (res.status === 401) return { success: false, status: 401 }
    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
        throw new Error(data?.message || (res.status >= 500 ? "Something went wrong on our side. Try again in a moment." : "That request didn’t go through. Check the details and try again."))
    }
    return data
}
