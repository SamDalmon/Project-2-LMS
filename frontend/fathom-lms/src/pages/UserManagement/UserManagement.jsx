import styles from "./UserManagement.module.css";
import { toast } from "sonner";
import UserCard from "../../components/UserCard/UserCard";
import EditUserCard from "../../components/EditUserCard/EditUserCard";
import MainLayout from "../../layouts/MainLayout/MainLayout";
import { useEffect, useState } from "react";
import { usersApi } from "../../api/usersAPI";
import { isRequestCanceled } from "../../api/apiClient";
import { useAuth } from "../../context/AuthContext";

export default function UserManagement() {
  const { user, fetchCurrentUser } = useAuth();
  const currentUserId = user.pk;
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchUsers() {
      setLoading(true);
      setError(null);

      try {
        const data = await usersApi.getAllUsers(controller.signal);
        setUsers(data);
      } catch (err) {
        if (!isRequestCanceled(err)) {
          setError(err);
        }
      } finally {
        setLoading(false);
      }

      //Put current user at start of users list
      if (users[0].pk !== currentUserId) {
        const userPos = users.findIndex((user) => user.pk === currentUserId);
        setUsers((prevUsers) => {
          prevUsers.unshift(users.splice(userPos, 1)[0]);
        });
      }
    }

    fetchUsers();

    return () => controller.abort();
  }, []);

  const handleUserUpdate = (updatedUser) => {
    setUsers((prevUsers) => {
      return prevUsers.map((user) => {
        return user.pk === updatedUser.pk ? updatedUser : user;
      });
    });
  };

  const handleApprove = async (user) => {
    try {
      await usersApi.approveUser(user);
      handleUserUpdate({ ...user, status: "ACTIVE" });
    } catch (error) {
      console.error(
        `Approving user ${user.first_name} ${user.last_name} failed for ${error}`,
      );
      toast.error(`Approving user ${user.first_name} ${user.last_name} failed`);
    }
  };

  const handleReject = async (user) => {
    try {
      await usersApi.rejectUser(user);
      handleUserUpdate({ ...user, status: "REJECTED" });
    } catch (error) {
      console.error(
        `Rejecting user ${user.first_name} ${user.last_name} failed for ${error}`,
      );
      toast.error(`Rejecting user ${user.first_name} ${user.last_name} failed`);
    }
  };

  const handleUserEdit = async (updatedUser) => {
    try {
      await usersApi.updateUser(updatedUser);
      handleUserUpdate(updatedUser);
      setEditingId(null);
      if (updatedUser.pk === user.pk) {
        fetchCurrentUser();
      }
      toast.success(`Updating user ${updatedUser.username} succeeded`);
    } catch (error) {
      console.error(`Editing user ${updatedUser.username} failed for ${error}`);
      toast.error(`Editing user ${updatedUser.username} failed`);
    }
  };

  const handleCancel = () => setEditingId(null);

  const handleDelete = async (deleteUser) => {
    const fullName = `${deleteUser.first_name} ${deleteUser.last_name}`;
    try {
      await usersApi.deleteUser(deleteUser.pk);
      setUsers((prevUsers) => {
        return prevUsers.filter((user) => user.pk !== deleteUser.pk);
      });
      toast.success(`User ${fullName} has been deleted successfully!`);
    } catch (error) {
      console.error(`User ${fullName} failed to be deleted for ${error}!`);
      toast.error(`User ${fullName} failed to be deleted!`);
    }
  };

  if (loading) return <h2>Loading Users...</h2>;
  if (error) return <h2>Error: {error.message}</h2>;

  return (
    <MainLayout
      content={
        <div className={styles.usersContainer}>
          {users.map((user) =>
            editingId !== user.pk ? (
              <UserCard
                key={user.pk}
                user={user}
                onEdit={() => setEditingId(user.pk)}
                onDelete={() => handleDelete(user)}
                onApprove={handleApprove}
                onReject={handleReject}
                isCurrentUser={currentUserId === user.pk}
              />
            ) : (
              <EditUserCard
                key={user.pk}
                initialUser={user}
                onSave={handleUserEdit}
                onCancel={handleCancel}
                isCurrentUser={currentUserId === user.pk}
              />
            ),
          )}
        </div>
      }
    />
  );
}
