namespace HoangDucHuu_2123110406.Constants;

public static class ApplicationRoles
{
    public const string Admin = "Admin";
    public const string Supervisor = "Supervisor";
    public const string Operator = "Operator";

    public static readonly string[] All = [Admin, Supervisor, Operator];
    public const string OperatorOrAbove = $"{Operator},{Supervisor},{Admin}";
    public const string SupervisorOrAbove = $"{Supervisor},{Admin}";
}
