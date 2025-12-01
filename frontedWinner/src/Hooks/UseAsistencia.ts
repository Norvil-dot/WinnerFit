import { useEffect, useState } from "react";
import { useAuth } from '../Context/AuthContext';
import { Asistencia } from "../types"; // Usa tu tipo combinado, ver abajo

export function useAsistencia() {
    const { token, logout } = useAuth();
    const [asistencia, setAsistencia] = useState<Asistencia[]>([]);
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
    // OBTENER lista de asistencia (GET)
    const fetchAsistencia = async () => {

        if (!token) {
            logout();
            throw new Error("No autorizado - sesión expirada");
        }

        setLoading(true);
        setError(null);
        fetch("http://localhost:8080/backendWinner/asistencia", withAuthHeaders())
            .then(res => {
                handleUnauthorized(res);
                if (!res.ok) throw new Error("Error al cargar asistencia");
                return res.json();
            })
            .then(data => setAsistencia(data ?? []))
            .catch(err => setError(err.message))
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        fetchAsistencia();
    }, [token]);

    // ELIMINAR asistencia (DELETE)
    const deleteAsistencia = (idAsistencia: number) => {
        setLoading(true);
        setError(null);

        if (!token) {
            logout();
            throw new Error("No autorizado - sesión expirada");
        }

        fetch(`http://localhost:8080/backendWinner/asistencia/${idAsistencia}`, withAuthHeaders({
            method: "DELETE",
        }))
            .then(res => {
                handleUnauthorized(res);
                if (!res.ok) throw new Error("Error al eliminar asistencia");
                return;
            })
            .then(() => {
                setAsistencia(prev => prev.filter(s => s.idAsistencia !== idAsistencia));
            })
            .catch(err => setError(err.message))
            .finally(() => setLoading(false));
    };


    // AGREGAR un nuevo asistencia (POST)
    const agregarAsistencia = async (newAsistencia: Asistencia) => {
        setLoading(true);
        setError(null);
        try {
            const response = await fetch("http://localhost:8080/backendWinner/asistencia", withAuthHeaders({
                method: "POST",
                body: JSON.stringify(newAsistencia)
            }));
            handleUnauthorized(response);
            if (!response.ok) throw new Error("Error al agregar asistencia");
            //await fetchSocios(); // Refresca la lista
            return await response.json();
        } catch (e: any) {
            setError(e.message || "Error desconocido");
        } finally {
            setLoading(false);
        }
    };

    // ACTUALIZAR asistencia (PUT)
    const actualizarAsistencia = async (datosActualizados: Partial<Asistencia>) => {
        setLoading(true);
        setError(null);
        try {
            const response = await fetch("http://localhost:8080/backendWinner/asistencia", withAuthHeaders({
                method: "PUT",
                body: JSON.stringify(datosActualizados)
            }));
            handleUnauthorized(response);
            if (!response.ok) throw new Error("Error al actualizar asistencia");
            return await response.json();
        } catch (e: any) {
            setError(e.message || "Error desconocido");
            return { actualizado: false, mensaje: e.message || "Error desconocido" };
        } finally {
            setLoading(false);
        }
    };



    return { asistencia, loading, error, fetchAsistencia, deleteAsistencia, agregarAsistencia, actualizarAsistencia };
}
