using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using RainHarvest.Api.Domain;
using RainHarvest.Contracts;

namespace RainHarvest.Api.Infrastructure.Persistence.Configurations;

internal sealed class DeviceConfiguration : IEntityTypeConfiguration<Device>
{
    public void Configure(EntityTypeBuilder<Device> builder)
    {
        builder.HasKey(d => d.Id);
        builder.Property(d => d.Id).HasMaxLength(Device.MaxIdLength);
        builder.Property(d => d.Name).HasMaxLength(128);
        builder.Property(d => d.Lid).HasMaxLength(16);

        // Always replaced as a whole and never queried by field, so one jsonb column is enough.
        builder.Property(d => d.Board).HasColumnType("jsonb").HasConversion(
            b => JsonSerializer.Serialize(b, MqttJson.Options),
            json => JsonSerializer.Deserialize<BoardStatus>(json, MqttJson.Options)!);

        // Deleting a site leaves its devices unassigned rather than deleting their history.
        builder.HasOne<Site>().WithMany().HasForeignKey(d => d.SiteId).OnDelete(DeleteBehavior.SetNull);
        builder.HasIndex(d => d.SiteId);
    }
}
