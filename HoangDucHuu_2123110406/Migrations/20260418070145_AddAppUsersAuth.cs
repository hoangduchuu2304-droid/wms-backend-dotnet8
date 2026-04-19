using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace HoangDucHuu_2123110406.Migrations
{
    /// <inheritdoc />
    public partial class AddAppUsersAuth : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "AppUsers",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Username = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    PasswordHash = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    Role = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: false),
                    IsActive = table.Column<bool>(type: "bit", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_AppUsers", x => x.Id);
                });

            migrationBuilder.InsertData(
                table: "AppUsers",
                columns: new[] { "Id", "CreatedAt", "IsActive", "PasswordHash", "Role", "Username" },
                values: new object[,]
                {
                    { 1, new DateTime(2026, 4, 18, 0, 0, 0, 0, DateTimeKind.Utc), true, "AQAAAAIAAYagAAAAEJefsMkSwm6aydxeqxRlQCG1d5vu0QodLpiL+Swqxq7VMdTmkkjxwXmJZncRq5Ltqg==", "Operator", "operator" },
                    { 2, new DateTime(2026, 4, 18, 0, 0, 0, 0, DateTimeKind.Utc), true, "AQAAAAIAAYagAAAAEEwutxygJp5/R2m4CfDJHutEz+C1k30CnfiRBRzxZnmnBf/H2y2YMmxNJpiECO8NDg==", "Supervisor", "supervisor" },
                    { 3, new DateTime(2026, 4, 18, 0, 0, 0, 0, DateTimeKind.Utc), true, "AQAAAAIAAYagAAAAEELXA+CbBW9rq8gNsUEBhziTRyM7vspRqdUfmgtUvdqRT5MIp5PDprJLsWdm52kMkw==", "Admin", "admin" }
                });

            migrationBuilder.CreateIndex(
                name: "IX_AppUsers_Username",
                table: "AppUsers",
                column: "Username",
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "AppUsers");
        }
    }
}
