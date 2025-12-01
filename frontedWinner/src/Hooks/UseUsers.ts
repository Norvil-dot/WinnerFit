import { useEffect, useState } from "react";
import { Persona } from "../types"; // Usa tu tipo combinado, ver abajo
import { useAuth } from "../Context/AuthContext";


export function usePersonaAdmin() {
    const { token, logout } = useAuth();
    const [persona, setPersona] = useState<Persona[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const withAuthHeaders = (options: RequestInit = {}): RequestInit => {
        return {
            ...options, // Mantiene los headers originales
            headers: {
                "Content-Type": "application/json",
                ...(options.headers || {}),
                ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
        };
    };

    const handleUnauthorized = (res: Response) => {
        if (res.status === 401) {
            logout();
            throw new Error("No autorizado - sesión expirada");
        }
    };

    // OBTENER lista de socios (GET)
    const fetchPersonaAdmin = async () => {
        if (!token) {
            logout();
            throw new Error("No autorizado - sesión expirada");
        }
        setLoading(true);
        setError(null);
        fetch("http://localhost:8080/backendWinner/persona", withAuthHeaders())
            .then(res => {
                handleUnauthorized(res);
                if (!res.ok) throw new Error("Error al cargar personas");
                return res.json();
            })
            .then(data => setPersona(data ?? []))
            .catch(err => setError(err.message))
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        fetchPersonaAdmin();
    }, []);

    // ELIMINAR persona (DELETE)
    const deletePersonaAdmin = (idPersona: number) => {
        setLoading(true);
        setError(null);

        fetch(`http://localhost:8080/backendWinner/persona/${idPersona}`, withAuthHeaders({
            method: "DELETE",
        }))
            .then(res => {
                handleUnauthorized(res);
                if (!res.ok) throw new Error("Error al eliminar persona");
                return;
            })
            .then(() => {
                setPersona(prev => prev.filter(p => p.idPersona !== idPersona));
            })
            .catch(err => setError(err.message))
            .finally(() => setLoading(false));
    };

    // AGREGAR un nuevo persona (POST)
    const agregarPersonaAdmin = async (newPersona: Persona) => {
        setLoading(true);
        setError(null);
        try {
            const response = await fetch("http://localhost:8080/backendWinner/persona", withAuthHeaders({
                method: "POST",
                body: JSON.stringify(newPersona)
            }));
            handleUnauthorized(response);
            if (!response.ok) throw new Error("Error al agregar persona");
            //await fetchPersonaAdmin(); // Refresca la lista
            return await response.json();
        } catch (e: any) {
            setError(e.message || "Error desconocido");
        } finally {
            setLoading(false);
        }
    };

    return { persona, loading, error, fetchPersonaAdmin, deletePersonaAdmin, agregarPersonaAdmin };


}