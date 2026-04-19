using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace HoangDucHuu_2123110406.Migrations
{
    /// <inheritdoc />
    public partial class AddAuditAndConcurrency : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "CreatedBy",
                table: "OutboundOrders",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<DateTime>(
                name: "UpdatedAt",
                table: "OutboundOrders",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "UpdatedBy",
                table: "OutboundOrders",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<byte[]>(
                name: "RowVersion",
                table: "InventoryItems",
                type: "rowversion",
                rowVersion: true,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "CreatedBy",
                table: "InboundOrders",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<DateTime>(
                name: "UpdatedAt",
                table: "InboundOrders",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "UpdatedBy",
                table: "InboundOrders",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "ApprovedAt",
                table: "AdjustmentDocuments",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "ApprovedBy",
                table: "AdjustmentDocuments",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "CompletedAt",
                table: "AdjustmentDocuments",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "CompletedBy",
                table: "AdjustmentDocuments",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "CreatedBy",
                table: "AdjustmentDocuments",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<DateTime>(
                name: "UpdatedAt",
                table: "AdjustmentDocuments",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "UpdatedBy",
                table: "AdjustmentDocuments",
                type: "nvarchar(max)",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "CreatedBy",
                table: "OutboundOrders");

            migrationBuilder.DropColumn(
                name: "UpdatedAt",
                table: "OutboundOrders");

            migrationBuilder.DropColumn(
                name: "UpdatedBy",
                table: "OutboundOrders");

            migrationBuilder.DropColumn(
                name: "RowVersion",
                table: "InventoryItems");

            migrationBuilder.DropColumn(
                name: "CreatedBy",
                table: "InboundOrders");

            migrationBuilder.DropColumn(
                name: "UpdatedAt",
                table: "InboundOrders");

            migrationBuilder.DropColumn(
                name: "UpdatedBy",
                table: "InboundOrders");

            migrationBuilder.DropColumn(
                name: "ApprovedAt",
                table: "AdjustmentDocuments");

            migrationBuilder.DropColumn(
                name: "ApprovedBy",
                table: "AdjustmentDocuments");

            migrationBuilder.DropColumn(
                name: "CompletedAt",
                table: "AdjustmentDocuments");

            migrationBuilder.DropColumn(
                name: "CompletedBy",
                table: "AdjustmentDocuments");

            migrationBuilder.DropColumn(
                name: "CreatedBy",
                table: "AdjustmentDocuments");

            migrationBuilder.DropColumn(
                name: "UpdatedAt",
                table: "AdjustmentDocuments");

            migrationBuilder.DropColumn(
                name: "UpdatedBy",
                table: "AdjustmentDocuments");
        }
    }
}
